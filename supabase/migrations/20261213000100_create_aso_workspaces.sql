create table if not exists public.aso_workspaces (
    id uuid primary key default gen_random_uuid(),
    owner_user_id uuid not null unique references auth.users(id) on delete cascade,
    company_data jsonb not null default '{}'::jsonb,
    employees jsonb not null default '[]'::jsonb,
    positions jsonb not null default '["Auxiliar","Técnico","Analista","Coordenador","Gerente"]'::jsonb,
    sectors jsonb not null default '["Administrativo","Operacional","Vendas","RH","TI"]'::jsonb,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);
alter table public.aso_workspaces enable row level security;
revoke all on table public.aso_workspaces from anon;
grant select, insert, update, delete on public.aso_workspaces to authenticated;
drop policy if exists "workspace_select_own" on public.aso_workspaces;
create policy "workspace_select_own" on public.aso_workspaces for select to authenticated using ((select auth.uid()) = owner_user_id);
drop policy if exists "workspace_insert_own" on public.aso_workspaces;
create policy "workspace_insert_own" on public.aso_workspaces for insert to authenticated with check ((select auth.uid()) = owner_user_id);
drop policy if exists "workspace_update_own" on public.aso_workspaces;
create policy "workspace_update_own" on public.aso_workspaces for update to authenticated using ((select auth.uid()) = owner_user_id) with check ((select auth.uid()) = owner_user_id);
drop policy if exists "workspace_delete_own" on public.aso_workspaces;
create policy "workspace_delete_own" on public.aso_workspaces for delete to authenticated using ((select auth.uid()) = owner_user_id);
create or replace function public.set_aso_workspace_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
    new.updated_at = now();
    return new;
end;
$$;
drop trigger if exists trg_aso_workspace_updated_at on public.aso_workspaces;
create trigger trg_aso_workspace_updated_at before update on public.aso_workspaces for each row execute function public.set_aso_workspace_updated_at();
comment on table public.aso_workspaces is 'Workspace do ASO Manager. Dados pessoais e ocupacionais; acesso restrito por RLS ao usuário proprietário.';
