# SECURITY.md — Checklist mínimo de segurança

Checklist de referência para avaliar a prontidão de segurança antes do lançamento. **Marque cada requisito somente depois de verificar sua implementação e registrar evidências.** A presença deste documento não significa que os controles já estejam implementados.

## Autenticação e acesso

- [ ] **1. HTTPS em tudo:** todo o tráfego público usa HTTPS; HTTP é redirecionado ou bloqueado e cookies sensíveis usam `Secure`.
- [ ] **2. Senhas com hash:** senhas são armazenadas somente com hash adaptativo seguro, preferencialmente Argon2id ou bcrypt, com parâmetros atuais.
- [ ] **3. MFA (2 fatores):** autenticação multifator está disponível e é exigida para contas privilegiadas; recuperação também é protegida.
- [ ] **4. Controle de acesso por papel:** permissões são verificadas no servidor/banco conforme papéis e recursos, não apenas pela interface.
- [ ] **5. Expiração de sessão:** sessões têm expiração, renovação segura e revogação no logout, troca de credenciais ou evento de risco.
- [ ] **6. Princípio do menor privilégio:** usuários, serviços, chaves e funções recebem somente as permissões estritamente necessárias.

## Entrada e dados

- [ ] **7. Validação de inputs:** entradas são validadas no servidor com esquema, tipo, tamanho, formato e limites esperados.
- [ ] **8. Sanitização de dados:** conteúdo não confiável é tratado conforme o contexto de saída para reduzir riscos de XSS e injeção.
- [ ] **9. Prepared statements (anti SQL injection):** consultas ao banco usam parâmetros vinculados; SQL dinâmico é evitado ou rigorosamente controlado.
- [ ] **10. CORS configurado:** origens, métodos e cabeçalhos permitidos são explícitos e restritos aos domínios necessários.
- [ ] **11. Rate limit:** endpoints sensíveis têm limitação de frequência, proteção contra abuso e respostas apropriadas.
- [ ] **12. Criptografia de dados sensíveis:** dados sensíveis são protegidos em trânsito e em repouso, com chaves gerenciadas e acesso restrito.

## Código e deploy

- [ ] **13. Secrets fora do código:** credenciais e chaves não estão no repositório, logs ou bundle do cliente; são fornecidas por variáveis/gerenciador de segredos.
- [ ] **14. Dependências atualizadas:** dependências são inventariadas, mantidas atualizadas e verificadas regularmente contra vulnerabilidades conhecidas.
- [ ] **15. Migrations versionadas:** alterações de esquema são versionadas, revisadas e aplicadas por processo reproduzível entre ambientes.
- [ ] **16. Rollback pronto:** existe procedimento documentado e testado para reverter deploys e mudanças de banco, com estratégia para preservar dados.

## Operação

- [ ] **17. Logs de segurança:** eventos relevantes são registrados com contexto suficiente, sem expor senhas, tokens ou dados sensíveis.
- [ ] **18. Monitoramento e alertas:** disponibilidade, erros e eventos de segurança são monitorados, com alertas encaminhados a responsáveis.
- [ ] **19. Backup automático (testado):** backups são automáticos, protegidos e retidos conforme política; restaurações são testadas periodicamente.
- [ ] **20. Plano de recuperação:** existe plano documentado de resposta a incidentes e recuperação, com responsáveis, prioridades e objetivos de recuperação.

---

**Critério de conclusão:** cada item deve ter evidência verificável, responsável e data da última validação. Requisitos aplicáveis devem ser avaliados em produção e nos ambientes de desenvolvimento/teste, conforme o risco.
