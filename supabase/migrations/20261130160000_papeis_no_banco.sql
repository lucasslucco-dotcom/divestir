-- Papéis no banco (30/11/2026, conferência de segurança pedida pelo Lucas).
--
-- Antes: qualquer login da equipe, de qualquer papel, podia gravar direto nas tabelas
-- (mudar preço, apagar pedido, mexer em design), porque as regras eram "equipe: acesso
-- total". O painel não mostra esses botões à Operação, mas o banco deixava.
--
-- Agora: quem está logado só LÊ. Gravar é só pelo servidor do site (que confere o papel
-- antes) e pela rotina painel_mover_pedido, que só deixa passar os caminhos permitidos.
-- De quebra, cada tabela fica com uma regra de leitura por papel (o aviso de
-- desempenho do Supabase sobre duas regras de leitura para o mesmo papel some).

-- ---------------------------------------------------------------------
-- 1. Quem está logado não grava mais direto em tabela nenhuma.
-- ---------------------------------------------------------------------
revoke insert, update, delete, truncate, references, trigger
  on all tables in schema public
  from authenticated;
revoke usage, select, update on all sequences in schema public from authenticated;

-- ---------------------------------------------------------------------
-- 2. Catálogo: visitante vê o que está ativo; a equipe vê tudo. Ninguém logado altera.
-- ---------------------------------------------------------------------
drop policy "catalogo: ver pecas ativas" on public.pecas;
drop policy "equipe: acesso total as pecas" on public.pecas;
create policy "catalogo: visitante ve as pecas ativas"
  on public.pecas for select to anon
  using (ativo);
create policy "catalogo: logado ve as pecas ativas e a equipe ve todas"
  on public.pecas for select to authenticated
  using (ativo or (select privado.e_equipe()));

drop policy "catalogo: ver cores ativas" on public.cores;
drop policy "equipe: acesso total as cores" on public.cores;
create policy "catalogo: visitante ve as cores ativas"
  on public.cores for select to anon
  using (ativo);
create policy "catalogo: logado ve as cores ativas e a equipe ve todas"
  on public.cores for select to authenticated
  using (ativo or (select privado.e_equipe()));

drop policy "catalogo: ver fotos de base das pecas e cores ativas" on public.peca_imagens;
drop policy "equipe: acesso total as fotos de base" on public.peca_imagens;
create policy "catalogo: visitante ve as fotos de base das pecas e cores ativas"
  on public.peca_imagens for select to anon
  using (
    exists (select 1 from public.pecas p where p.id = peca_imagens.peca_id and p.ativo)
    and exists (select 1 from public.cores c where c.id = peca_imagens.cor_id and c.ativo)
  );
create policy "catalogo: logado ve as fotos de base ativas e a equipe ve todas"
  on public.peca_imagens for select to authenticated
  using (
    (select privado.e_equipe())
    or (
      exists (select 1 from public.pecas p where p.id = peca_imagens.peca_id and p.ativo)
      and exists (select 1 from public.cores c where c.id = peca_imagens.cor_id and c.ativo)
    )
  );

drop policy "catalogo: ver designs ativos" on public.designs;
drop policy "equipe: acesso total aos designs" on public.designs;
create policy "catalogo: visitante ve os designs ativos"
  on public.designs for select to anon
  using (status = 'ativo');
create policy "catalogo: logado ve os designs ativos e a equipe ve todos"
  on public.designs for select to authenticated
  using (status = 'ativo' or (select privado.e_equipe()));

-- ---------------------------------------------------------------------
-- 3. Pedidos, peças do pedido, fotos, histórico e avisos: a equipe só lê.
-- ---------------------------------------------------------------------
drop policy "equipe: acesso total aos pedidos" on public.pedidos;
create policy "equipe: ver os pedidos"
  on public.pedidos for select to authenticated
  using ((select privado.e_equipe()));

drop policy "equipe: acesso total aos itens dos pedidos" on public.itens_pedido;
create policy "equipe: ver as pecas dos pedidos"
  on public.itens_pedido for select to authenticated
  using ((select privado.e_equipe()));

drop policy "equipe: acesso total as fotos dos clientes" on public.fotos;
create policy "equipe: ver as fotos dos clientes"
  on public.fotos for select to authenticated
  using ((select privado.e_equipe()));

drop policy "equipe: acesso total ao historico de status" on public.status_historico;
create policy "equipe: ver o historico de status"
  on public.status_historico for select to authenticated
  using ((select privado.e_equipe()));

drop policy "equipe: acesso total as notificacoes" on public.notificacoes;
create policy "equipe: ver os avisos mandados"
  on public.notificacoes for select to authenticated
  using ((select privado.e_equipe()));

-- ---------------------------------------------------------------------
-- 4. Equipe: quem é da equipe vê a equipe. Entrar, sair e mudar de papel é pelo
--    servidor do site, depois de conferir que quem pediu é admin.
-- ---------------------------------------------------------------------
drop policy "admin: gerenciar a equipe" on public.equipe;
drop policy "equipe: ver a propria linha" on public.equipe;
drop policy "equipe: ver os colegas" on public.equipe;
create policy "equipe: ver a equipe"
  on public.equipe for select to authenticated
  using ((select privado.e_equipe()));

-- ---------------------------------------------------------------------
-- 5. Mover pedido: a rotina passa a gravar com a permissão dela (security definer),
--    porque quem chama não grava mais direto. As conferências são as mesmas de antes:
--    só a equipe, só os caminhos permitidos, rastreio para "enviado" e cancelar só o
--    admin.
-- ---------------------------------------------------------------------
create or replace function public.painel_mover_pedido(
  p_numero bigint,
  p_para text,
  p_rastreio text default null,
  p_nota text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  atual public.pedidos;
  permitido text[];
  rastreio_novo text := nullif(btrim(coalesce(p_rastreio, '')), '');
begin
  if not (select privado.e_equipe()) then
    raise exception 'sem permissão' using errcode = '42501';
  end if;

  select * into atual from public.pedidos where numero = p_numero for update;
  if atual.id is null then
    raise exception 'pedido % não existe', p_numero;
  end if;

  if rastreio_novo is not null and char_length(rastreio_novo) > 60 then
    raise exception 'rastreio comprido demais';
  end if;

  -- Só corrigir o rastreio de um pedido que já saiu.
  if atual.status = 'enviado' and p_para = 'enviado' then
    if rastreio_novo is null then
      raise exception 'falta o rastreio';
    end if;
    update public.pedidos set rastreio = rastreio_novo where id = atual.id;
    return 'enviado';
  end if;

  permitido := case atual.status
    when 'aguardando_pagamento' then array['cancelado']
    when 'pago' then array['revisao_arte', 'cancelado']
    when 'revisao_arte' then array['em_producao', 'ajuste_foto', 'cancelado']
    when 'ajuste_foto' then array['revisao_arte', 'cancelado']
    when 'em_producao' then array['enviado', 'revisao_arte', 'cancelado']
    when 'enviado' then array['entregue', 'em_producao']
    when 'entregue' then array['enviado']
    else array[]::text[]
  end;
  if p_para is null or not (p_para = any (permitido)) then
    raise exception 'mudança não permitida: de % para %', atual.status, p_para;
  end if;

  if p_para = 'cancelado' and not (select privado.e_admin()) then
    raise exception 'só o administrador cancela um pedido' using errcode = '42501';
  end if;
  if p_para = 'enviado' and coalesce(rastreio_novo, atual.rastreio) is null then
    raise exception 'falta o rastreio';
  end if;

  update public.pedidos
  set status = p_para,
      rastreio = case when p_para = 'enviado' then coalesce(rastreio_novo, rastreio) else rastreio end
  where id = atual.id;

  insert into public.status_historico (pedido_id, de, para, por_usuario, nota)
  values (atual.id, atual.status, p_para, (select auth.uid()), nullif(btrim(coalesce(p_nota, '')), ''));

  return p_para;
end;
$$;

revoke all on function public.painel_mover_pedido(bigint, text, text, text) from public, anon;
grant execute on function public.painel_mover_pedido(bigint, text, text, text) to authenticated, service_role;
