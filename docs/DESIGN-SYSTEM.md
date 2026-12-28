# MetaDay — sistema visual

## Direção

O MetaDay usa uma linguagem editorial e funcional: carvão, tons minerais, latão discreto e tipografia de leitura confortável. A personalidade vem do nome, da escrita, dos dados reais e de detalhes bem resolvidos — não de ornamentos repetidos.

## Fundamentos

- **Cor:** fundo carvão `#11100e`, superfícies quentes, texto marfim e latão como cor de ação e orientação. Verde, azul e roxo não são cores de marca; cores de estado devem ser discretas e sem competir com o conteúdo.
- **Tipografia:** DM Sans para navegação, dados e texto de interface; Instrument Serif para momentos editoriais curtos.
- **Hierarquia:** um título principal por tela, metadados pequenos mas legíveis, números com alinhamento tabular e ações primárias claras.
- **Superfícies:** cartões sólidos, bordas finas e poucos níveis de elevação. Sem blur generalizado, brilhos móveis ou efeitos de vidro em áreas de conteúdo.
- **Ícones:** Lucide com traço consistente, sempre ligados a uma ação ou conceito reconhecível. Não usar pictogramas decorativos, emojis ou o símbolo de brilho como substituto de significado.
- **Imagens:** não envolver imagens raster comprimidas em SVG. A abertura principal usa dados reais da conta em uma composição HTML acessível. Ilustrações específicas podem continuar em SVG/3D quando ajudam a explicar o recurso e mantêm a mesma paleta.
- **Movimento:** reservado para feedback e transições úteis; respeita `prefers-reduced-motion`. Evitar flutuação constante e parallax decorativo.
- **Responsividade:** a ordem e a leitura dos dados permanecem claras em telas estreitas; as áreas de navegação mantêm rótulos visíveis.

## Tokens

| Token | Valor |
|---|---|
| Fundo | `#11100e` |
| Superfície | `#1c1a16` |
| Superfície elevada | `#211e19` |
| Borda | `#383329` |
| Texto | `#eee8dc` |
| Texto secundário | `#c7c0b3` |
| Texto discreto | `#938d81` |
| Latão | `#c5a875` |
| Latão claro | `#ddc697` |
| Raio pequeno/médio/grande | 8 / 12 / 16 px |

## Referências de usabilidade

- [Apple Human Interface Guidelines — Design Principles](https://developer.apple.com/design/human-interface-guidelines/design-principles/)
- [Nielsen Norman Group — Aesthetic and Minimalist Design](https://www.nngroup.com/articles/aesthetic-minimalist-design/)
- [Nielsen Norman Group — Icon Usability](https://www.nngroup.com/articles/icon-usability/)
- [Nielsen Norman Group — Consistency and Standards](https://www.nngroup.com/articles/consistency-and-standards/)

As referências orientam hierarquia, consistência e simplicidade; o resultado mantém identidade própria do MetaDay.
