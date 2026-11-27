-- V108. Run once in the EXISTING shop project SQL Editor. No secrets in this file.
-- All functions are SECURITY INVOKER: existing table RLS remains in force.
BEGIN;
ALTER TABLE public.sales ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
CREATE INDEX IF NOT EXISTS mpa_v108_sales_changed ON public.sales(updated_at,id);
CREATE INDEX IF NOT EXISTS mpa_v108_products_changed ON public.products(updated_at,id);
CREATE OR REPLACE FUNCTION public.mpa_v108_touch_sale() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public,pg_temp AS $$
BEGIN NEW.updated_at=clock_timestamp(); RETURN NEW; END $$;
DROP TRIGGER IF EXISTS mpa_v108_sale_changed ON public.sales;
CREATE TRIGGER mpa_v108_sale_changed BEFORE INSERT OR UPDATE ON public.sales
FOR EACH ROW EXECUTE FUNCTION public.mpa_v108_touch_sale();
CREATE TABLE IF NOT EXISTS public.mpa_v108_operations (
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 operation_id uuid NOT NULL,
 result jsonb NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,operation_id)
);
GRANT SELECT,INSERT ON public.mpa_v108_operations TO authenticated;
GRANT ALL ON public.mpa_v108_operations TO service_role;
REVOKE ALL ON public.mpa_v108_operations FROM anon;
ALTER TABLE public.mpa_v108_operations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS mpa_v108_read_own ON public.mpa_v108_operations;
CREATE POLICY mpa_v108_read_own ON public.mpa_v108_operations FOR SELECT TO authenticated USING(user_id=auth.uid());
DROP POLICY IF EXISTS mpa_v108_insert_own ON public.mpa_v108_operations;
CREATE POLICY mpa_v108_insert_own ON public.mpa_v108_operations FOR INSERT TO authenticated WITH CHECK(user_id=auth.uid());
CREATE OR REPLACE FUNCTION public.mpa_v108_apply(operation jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public,pg_temp AS $$
DECLARE
 uid uuid:=auth.uid(); oid uuid:=(operation->>'id')::uuid;
 kind text:=operation->>'kind'; prior jsonb; result jsonb;
 profile jsonb; effective jsonb; state jsonb; entry jsonb; line jsonb;
 stock public.products%ROWTYPE; sale public.sales%ROWTYPE;
 sid uuid; needed numeric; stocks jsonb:='{}'; quantities jsonb:='{}';
 rowdata jsonb; total_amount numeric; subtotal_amount numeric; balance numeric;
 paid_amount numeric; old_notes jsonb; payment jsonb; is_admin boolean;
 perms jsonb; permission_name text; write_count integer;
BEGIN
 IF uid IS NULL OR oid IS NULL THEN RAISE EXCEPTION 'Sign in required' USING ERRCODE='42501'; END IF;
 -- Serializes same-shop replay, including retries from two tabs. Released on commit/rollback.
 PERFORM pg_advisory_xact_lock(hashtext('MPA-V108-MICKY-MPA-MAIN'));
 SELECT to_jsonb(p) INTO profile FROM public.profiles p WHERE p.id=uid;
 IF profile IS NULL OR profile->>'active'='false' THEN RAISE EXCEPTION 'Inactive account' USING ERRCODE='42501'; END IF;
 SELECT payload INTO state FROM public.mpa_app_state WHERE scope='MICKY-MPA-MAIN' FOR UPDATE;
 IF state IS NULL THEN RAISE EXCEPTION 'Shop state is missing'; END IF;
 -- Respect the existing application's remotely managed account limits (never the cached profile).
 SELECT x INTO effective FROM jsonb_array_elements(COALESCE(state->'users','[]')) x WHERE x->>'id'=uid::text OR x->>'authId'=uid::text OR lower(x->>'username')=lower(profile->>'username') LIMIT 1;
 IF effective->>'active'='false' THEN RAISE EXCEPTION 'Inactive account' USING ERRCODE='42501'; END IF;
 is_admin:=profile->>'role'='admin';
 perms:=COALESCE(effective->'permissions',profile->'permissions','[]');
 permission_name:=CASE kind WHEN 'sale' THEN 'sell' WHEN 'expense' THEN 'manage_expenses' WHEN 'payment' THEN 'pay_debts' ELSE NULL END;
 IF permission_name IS NULL THEN RAISE EXCEPTION 'Unsupported operation'; END IF;
 IF NOT is_admin AND NOT (perms ? permission_name OR perms ? 'all') THEN RAISE EXCEPTION 'Permission denied' USING ERRCODE='42501'; END IF;
 SELECT o.result INTO prior FROM public.mpa_v108_operations o WHERE o.user_id=uid AND o.operation_id=oid;
 IF prior IS NOT NULL THEN RETURN prior; END IF;
 IF kind='sale' THEN
  rowdata:=operation->'row'; sid:=(rowdata->>'id')::uuid;
  IF sid<>oid THEN RAISE EXCEPTION 'Sale ID must match operation ID'; END IF;
  IF EXISTS(SELECT 1 FROM public.sales WHERE id=sid) THEN RAISE EXCEPTION 'Sale already exists; review before replay'; END IF;
  subtotal_amount:=(rowdata->>'subtotal')::numeric;
  total_amount:=(rowdata->>'total')::numeric;
  balance:=(rowdata->>'debt')::numeric;
  IF total_amount IS NULL OR total_amount<0 OR balance IS NULL OR balance<0 OR balance>total_amount THEN RAISE EXCEPTION 'Invalid totals'; END IF;
  IF jsonb_typeof(operation->'items')<>'array' THEN RAISE EXCEPTION 'Missing items'; END IF;
  IF jsonb_array_length(operation->'items')=0 THEN
   IF NOT COALESCE((operation->'sale'->>'extra')::boolean,false) OR total_amount<=0 THEN RAISE EXCEPTION 'Missing items'; END IF;
  ELSE
   IF EXISTS(SELECT 1 FROM jsonb_array_elements(operation->'items') i WHERE (i->>'quantity')::numeric<=0 OR (i->>'quantity')::numeric<>trunc((i->>'quantity')::numeric)) THEN RAISE EXCEPTION 'Invalid quantity'; END IF;
   IF (SELECT sum((i->>'total')::numeric) FROM jsonb_array_elements(operation->'items') i)<>subtotal_amount OR greatest(0,subtotal_amount-COALESCE((rowdata->>'discount')::numeric,0))<>total_amount THEN RAISE EXCEPTION 'Invalid sale calculation'; END IF;
  END IF;
  FOR line IN SELECT jsonb_build_object('product_id',i->>'product_id','quantity',sum((i->>'quantity')::numeric)) FROM jsonb_array_elements(operation->'items') i GROUP BY i->>'product_id' ORDER BY i->>'product_id' LOOP
   SELECT * INTO stock FROM public.products WHERE id=(line->>'product_id')::uuid AND active IS NOT FALSE FOR UPDATE;
   needed:=(line->>'quantity')::numeric;
   IF stock.id IS NULL OR stock.stock_qty<needed THEN RAISE EXCEPTION 'Stock changed or insufficient: %',line->>'product_id'; END IF;
   stocks:=stocks||jsonb_build_object(stock.id::text,stock.stock_qty-needed);
   quantities:=quantities||jsonb_build_object(stock.id::text,needed);
  END LOOP;
  INSERT INTO public.sales(id,branch_id,customer_id,sold_by,sale_date,subtotal,discount,total,paid,debt,payment_status,notes,created_at)
  VALUES(sid,NULLIF(rowdata->>'branch_id','')::uuid,NULL,uid,(rowdata->>'sale_date')::timestamptz,subtotal_amount,COALESCE((rowdata->>'discount')::numeric,0),total_amount,CASE WHEN balance=0 THEN 1 ELSE 0 END,balance,CASE WHEN balance=0 THEN 'paid' WHEN balance<total_amount THEN 'partial' ELSE 'unpaid' END,rowdata->>'notes',(rowdata->>'created_at')::timestamptz);
  FOR line IN SELECT * FROM jsonb_array_elements(operation->'items') LOOP
   INSERT INTO public.sale_items(sale_id,product_id,quantity,unit_price,buy_price,discount,total,profit)
   VALUES(sid,(line->>'product_id')::uuid,(line->>'quantity')::numeric,(line->>'unit_price')::numeric,(line->>'buy_price')::numeric,0,(line->>'total')::numeric,((line->>'unit_price')::numeric-(line->>'buy_price')::numeric)*(line->>'quantity')::numeric);
  END LOOP;
  -- Restore the locked before-sale balance minus exactly this sale. Handles legacy stock triggers.
  FOR line IN SELECT jsonb_build_object('id',key,'qty',value) FROM jsonb_each(stocks) LOOP
   UPDATE public.products SET stock_qty=(line->>'qty')::numeric,updated_at=clock_timestamp() WHERE id=(line->>'id')::uuid;
   GET DIAGNOSTICS write_count=ROW_COUNT;
   IF write_count<>1 THEN RAISE EXCEPTION 'Stock write denied' USING ERRCODE='42501'; END IF;
  END LOOP;
  FOR entry IN SELECT * FROM jsonb_array_elements(COALESCE(operation->'movements','[]')) LOOP
   IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(COALESCE(state->'movements','[]')) x WHERE x->>'id'=entry->>'id') THEN
    state:=jsonb_set(state,'{movements}',jsonb_build_array(entry)||COALESCE(state->'movements','[]'));
   END IF;
  END LOOP;
 ELSIF kind='expense' THEN
  entry:=operation->'expense';
  IF entry->>'id'<>oid::text OR (entry->>'amount')::numeric<=0 OR length(trim(entry->>'name'))=0 THEN RAISE EXCEPTION 'Invalid expense'; END IF;
  IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(COALESCE(state->'expenses','[]')) x WHERE x->>'id'=entry->>'id') THEN
   state:=jsonb_set(state,'{expenses}',jsonb_build_array((entry-'pendingSync')||jsonb_build_object('user',profile->>'username'))||COALESCE(state->'expenses','[]'));
  END IF;
 ELSIF kind='payment' THEN
  sid:=(operation->>'saleId')::uuid; payment:=operation->'payment'; paid_amount:=(payment->>'amount')::numeric;
  SELECT * INTO sale FROM public.sales WHERE id=sid FOR UPDATE;
  IF sale.id IS NULL THEN RAISE EXCEPTION 'Debt sale not found'; END IF;
  IF sale.debt<>(operation->>'expectedDebt')::numeric THEN RAISE EXCEPTION 'Debt changed on another device'; END IF;
  IF paid_amount IS NULL OR paid_amount<=0 OR paid_amount>sale.debt THEN RAISE EXCEPTION 'Invalid payment'; END IF;
  IF left(COALESCE(sale.notes,''),6)<>'MPA77:' THEN RAISE EXCEPTION 'Legacy debt requires online review'; END IF;
  old_notes:=substring(sale.notes FROM 7)::jsonb;
  payment:=payment||jsonb_build_object('id',oid,'user',profile->>'username');
  old_notes:=old_notes||jsonb_build_object('creditSale',true,'payments',COALESCE(old_notes->'payments','[]')||jsonb_build_array(payment));
  balance:=sale.debt-paid_amount;
  UPDATE public.sales SET debt=balance,paid=CASE WHEN balance=0 THEN 1 ELSE 0 END,payment_status=CASE WHEN balance=0 THEN 'paid' ELSE 'partial' END,notes='MPA77:'||old_notes::text WHERE id=sid;
  GET DIAGNOSTICS write_count=ROW_COUNT;
  IF write_count<>1 THEN RAISE EXCEPTION 'Debt write denied' USING ERRCODE='42501'; END IF;
 END IF;
 -- Never overwrite another device's complete snapshot: only the locked sections changed above.
 entry:=jsonb_build_object('id',oid::text,'title',CASE kind WHEN 'sale' THEN 'Mauzo yamehifadhiwa' WHEN 'payment' THEN 'Deni limelipwa' ELSE 'Matumizi yamehifadhiwa' END,'detail','Taarifa mpya ya M-P-A','user',profile->>'username','date',clock_timestamp(),'read',false,'targetPage',CASE WHEN kind='expense' THEN 'expenses' ELSE 'sales' END,'targetId',COALESCE(sid,oid)::text);
 state:=jsonb_set(state,'{notifications}',(SELECT COALESCE(jsonb_agg(n.value ORDER BY n.ordinality),'[]'::jsonb) FROM jsonb_array_elements(jsonb_build_array(entry)||COALESCE(state->'notifications','[]')) WITH ORDINALITY n(value,ordinality) WHERE n.ordinality<=200));
 IF kind IN ('sale','expense','payment') THEN
  UPDATE public.mpa_app_state SET payload=state,updated_at=clock_timestamp(),updated_by=uid WHERE scope='MICKY-MPA-MAIN';
  GET DIAGNOSTICS write_count=ROW_COUNT;
  IF write_count<>1 THEN RAISE EXCEPTION 'State write denied' USING ERRCODE='42501'; END IF;
 END IF;
 result:=jsonb_build_object('ok',true,'stocks',stocks,'balance',balance);
 INSERT INTO public.mpa_v108_operations(user_id,operation_id,result) VALUES(uid,oid,result);
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.mpa_v108_apply(jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.mpa_v108_apply(jsonb) TO authenticated;
COMMIT;
