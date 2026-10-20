# Login administrativo — EduGestao

Implementação provisória do acesso de administradores nas áreas **D.I** e **G.U.E**, baseada na branch `feature/tela-inicial`.

## Executar

```bash
npm install
npm start
```

Na tela inicial, escolha **Entrar como administrador**. Informe o código, o CPF e a área de acesso. As credenciais de demonstração estão no arquivo `data/administradores.json`.

| Área | Código de teste | CPF de teste |
| --- | --- | --- |
| D.I | `ADM-DI-001` | `11144477735` |
| G.U.E | `ADM-GUE-001` | `52998224725` |

Ao acertar os três campos, o aplicativo abre a tela branca de boas-vindas com o nome cadastrado. Dados incorretos não permitem a entrada.

Para executar os testes da validação:

```bash
npm test
```

**Importante:** esses dados são apenas para prototipagem. O JSON é enviado junto com o aplicativo e **não deve conter CPFs ou códigos reais**. Para autenticação de verdade, as credenciais devem ficar em um serviço seguro no servidor, com controle de sessão e permissões.
