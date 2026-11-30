-- A scheduled safety sweep is not new evidence or a new image approval.
-- Preserve durable review holds; ordinary event/review enqueue paths stay intact.
-- Function replacement only: no row replay, catalog writes or permission changes.
begin;
set local lock_timeout='3s';

create or replace function toptik_media_private.enqueue_routine(p_product text) returns boolean
language plpgsql set search_path=pg_catalog,pg_temp as $$
declare e public.shopify_gallery_copy_eligibility%rowtype; queued integer;
begin
 perform set_config('lock_timeout','3000ms',true);perform pg_advisory_xact_lock(hashtext('toptik-gallery-copy-sync'));
 select * into e from public.shopify_gallery_copy_eligibility where product_gid=p_product and enabled;
 if not found or exists(select 1 from toptik_media_private.products where product_gid=p_product and not enabled) then return false;end if;
 perform public.assert_shopify_verified_copy_identity(e.carousel_item_id,e.catalog_key,e.exact_gallery_sku,e.product_gid,e.variant_gid,e.exact_shopify_sku);
 insert into toptik_media_private.work_queue(product_gid,evidence,routine) values(p_product,'{}'::jsonb,true)
 on conflict(product_gid) do update set generation=work_queue.generation+1,status='pending',last_error=null,
  updated_at=clock_timestamp(),routine=true
 where work_queue.status='done';
 get diagnostics queued = row_count;
 return queued > 0;
end $$;

revoke all on function toptik_media_private.enqueue_routine(text) from public,anon,authenticated,service_role;
commit;
