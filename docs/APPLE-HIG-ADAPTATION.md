# Aplicação das Apple Human Interface Guidelines no MetaDay

## Referência estudada

- Skill upstream: [justinwetch/HIGAgentSkills](https://github.com/justinwetch/HIGAgentSkills)
- Fonte oficial: [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
- O repositório upstream é uma síntese independente das diretrizes, não uma publicação oficial da Apple.
- O MetaDay é uma PWA React/Vite. As orientações de iOS são adaptadas ao navegador e à PWA; APIs e comportamentos nativos não são copiados literalmente.

## Princípios aplicados

1. **Propósito e simplicidade:** cada seção deve deixar clara sua função e ação principal.
2. **Hierarquia:** título, contexto, dados e ações seguem uma ordem visual previsível.
3. **Consistência:** carvão, tons minerais, marfim e latão discreto são a identidade; cores de estado não viram cores de marca.
4. **Familiaridade:** navegação com rótulos claros, controles previsíveis e ícones Lucide com significado.
5. **Acessibilidade:** foco visível, nomes acessíveis, contraste, alvos de toque confortáveis e respeito a movimento/transparência reduzidos.
6. **Feedback:** mensagens breves e próximas do contexto; erro, aviso e sucesso não dependem apenas da cor.
7. **Responsividade:** conteúdo, navegação e formulários funcionam em larguras compactas e amplas, respeitando áreas seguras.
8. **Privacidade:** pedir permissões quando a funcionalidade for usada e explicar por que são necessárias.

## Decisões de adaptação para web/PWA

- Translucidez fica restrita à navegação; cartões e áreas de conteúdo usam superfícies sólidas.
- Não usar Liquid Glass ou APIs SwiftUI/UIKit como implementação web.
- Não transformar cada informação em um cartão, nem adicionar animações decorativas.
- Manter a arquitetura React, os fluxos de autenticação e os dados Supabase existentes.
- A validação automatizada não substitui teste real em iPhone, Android e desktop.

## Verificação

Registrar em cada PR quais páginas foram revisadas, quais testes automatizados passaram e quais verificações em dispositivos reais ainda precisam ser feitas.
