-- Catalog performance tuning for 100k+ products
-- Safe to run multiple times (uses IF NOT EXISTS)

-- Text search + trigram support
create extension if not exists pg_trgm;

-- Generated search vector for fast full-text search on name/description
alter table public.products
  add column if not exists search_vector tsvector
  generated always as (
    to_tsvector('simple',
      coalesce(name, '') || ' ' || coalesce(description, '')
    )
  ) stored;

create index if not exists products_search_vector_idx
  on public.products using gin (search_vector);

-- Trigram index helps partial-name lookups
create index if not exists products_name_trgm
  on public.products using gin (name gin_trgm_ops);

-- Primary listing order + keyset pagination
create index if not exists products_created_id_idx
  on public.products (created_at desc, id desc);

-- Common filters
create index if not exists products_metal_type_idx
  on public.products (metal_type);

create index if not exists products_collection_created_idx
  on public.products (collection_id, created_at desc);

create index if not exists products_featured_idx
  on public.products (is_featured)
  where is_featured = true;

-- Images lookup
create index if not exists product_images_product_id_idx
  on public.product_images (product_id);

-- Orders listing per user
create index if not exists orders_user_created_idx
  on public.orders (user_id, created_at desc);
