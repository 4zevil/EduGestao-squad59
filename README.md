# EduGestao — Login do Professor

Login do professor adaptado de [vanzsanz/login](https://github.com/vanzsanz/login) para a estrutura Expo da branch `feature/login-prof`.

O aplicativo utiliza Expo SDK 57, na mesma versão da branch de login administrativo.

O fluxo mantém a interface escura do projeto de referência: CPF, código de acesso, botão Entrar e tela de boas-vindas com o nome do professor e botão Sair.

## Backend

```bash
cd backend
npm ci
npm start
```

Se o Expo Go continuar exibindo uma versão anterior em cache, encerre o servidor e execute `npx expo start --clear`. O Expo Go instalado deve oferecer suporte ao SDK 57.

O servidor escuta na porta 3000 por padrão, configurável por `PORT`. As credenciais de demonstração ficam em `backend/professores.json` e são verificadas no servidor.

## Aplicativo

Em outro terminal, na raiz do projeto:

```bash
npm ci
npm start
```

No emulador Android, o endereço padrão da API é `http://10.0.2.2:3000`. No navegador ou simulador iOS, é `http://localhost:3000`.

Para usar um celular físico, crie um arquivo `.env.local` com:

```dotenv
EXPO_PUBLIC_API_URL=http://IP_DO_SEU_PC:3000
```

Use o endereço IP local do computador na mesma rede do celular. Reinicie o Expo após alterar a variável; libere a porta do servidor no firewall, se necessário.

## Testes

```bash
cd backend
npm test
```

**Observação:** os CPFs e códigos do JSON são fictícios, apenas para demonstração. Este protótipo não implementa autenticação de produção, sessões ou proteção de acesso às telas.
