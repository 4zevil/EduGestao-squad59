# EduGestao — Login do Professor

Tela de login do professor no mesmo padrão visual e de funcionamento do login administrativo do EduGestao, adaptada a partir do projeto [vanzsanz/login](https://github.com/vanzsanz/login).

## Organização

```text
EduGestao/
├── App.js
├── LoginProfessor.js
├── TelaProfessor.js
├── assets/
├── data/
│   └── professores.json
├── utils/
│   └── autenticacaoProf.js
└── tests/
    └── autenticacaoProf.test.mjs
```

## Executar

```bash
npm ci
npx expo start --clear
```

No Expo Go, informe o código e o CPF cadastrados em `data/professores.json`. Ambos devem corresponder ao mesmo professor.

| Professor | Código de teste | CPF de teste |
| --- | --- | --- |
| Carlos Silva | `PROF123` | `12345678901` |
| Ana Maria | `PROF456` | `98765432100` |

O login de demonstração consulta o JSON localmente, como a tela administrativa. Por isso, não precisa de backend separado, configuração de IP ou conexão com o servidor. Depois da validação, abre a tela branca com o nome do professor. O botão **Sair** retorna ao login.

## Testes

```bash
npm test
```

**Atenção:** os dados são fictícios e estão incluídos no aplicativo. A validação local é adequada somente para protótipos. Uma versão de produção precisará validar credenciais e controlar permissões em um servidor seguro, sem expor códigos ou CPFs reais no aplicativo.
