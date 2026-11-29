# Go Caraguá — Guia turístico de Caraguatatuba

Aplicação web do Projeto Integrador, desenvolvida com React, TypeScript, TanStack Start e Tailwind CSS.

## Requisitos

- Node.js 22 ou superior (recomendado)
- npm 10 ou superior

## Executar localmente

1. Abra esta pasta no Visual Studio Code.
2. Abra o terminal integrado (`Terminal` → `Novo Terminal`).
3. Instale as dependências:

   ```bash
   npm install
   ```

4. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

5. Acesse http://localhost:5173 no navegador.

## Outros comandos

```bash
npm run build    # gera a versão de produção
npm run preview  # visualiza a versão de produção
npm run lint     # verifica problemas de código
npm test         # executa os testes
```

## Estrutura principal

- `src/routes/`: páginas e rotas da aplicação.
- `src/components/`: componentes reutilizáveis e componentes de interface.
- `src/data/`: dados demonstrativos utilizados pelo frontend.
- `src/lib/`: funções e contextos compartilhados.
- `src/assets/`: imagens e recursos visuais.
- `public/`: arquivos públicos, como favicon.

## Observação sobre o estado atual

Esta versão contém a interface e funcionalidades demonstrativas do guia. A API própria e a persistência em banco de dados ainda serão desenvolvidas e integradas nas próximas etapas do Projeto Integrador.
