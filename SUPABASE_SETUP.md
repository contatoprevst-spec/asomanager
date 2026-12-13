# ASO Manager — Supabase

## Preparado nesta etapa
- Login, cadastro de conta, logout e solicitação de recuperação de senha.
- Persistência do cadastro da empresa, empregados, cargos e setores no Supabase.
- Migração inicial do armazenamento local quando a conta ainda não possui workspace.
- Isolamento de dados por usuário com Row Level Security (RLS).

## Configuração necessária
1. Reativar o projeto Supabase asocontrol no painel.
2. Executar o SQL em supabase/migrations/20261213000100_create_aso_workspaces.sql.
3. Copiar a chave publishable do projeto e inseri-la em www/js/supabase-config.js.
4. Confirmar que o schema public está habilitado para a Data API (ou expor a tabela nas configurações de API); a partir das mudanças de segurança do Supabase, novas tabelas podem não ser expostas automaticamente. Os GRANTs do SQL não substituem essa configuração.
5. Configurar Site URL e Redirect URLs em Authentication / URL Configuration.
6. Configurar SMTP próprio antes de usar confirmação de conta e recuperação de senha em produção.

Nunca coloque a chave secret ou service_role no navegador.

## Segurança e limitações
Esta versão cria um workspace por usuário autenticado. RLS restringe leitura e escrita à linha cujo owner_user_id corresponde a auth.uid(). Compartilhamento de empresa por equipes e perfis distintos ainda exige uma camada de organizações/membros antes de disponibilizar acesso multiusuário.

O projeto Supabase estava pausado no momento da implementação. Portanto, a migração SQL, autenticação e sincronização ainda precisam ser executadas e testadas após a reativação. Dados clínicos, diagnósticos e documentos médicos não devem ser adicionados sem avaliação específica de controles, auditoria, retenção e LGPD.

Dados locais são mantidos e enviados à nuvem apenas quando a conta autenticada ainda não possui workspace remoto.

## Referências
- https://supabase.com/docs/guides/auth
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/getting-started/api-keys
- https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
