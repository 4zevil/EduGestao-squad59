const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const app = require('../server');

let server;
let url;

before(async () => {
    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    url = `http://127.0.0.1:${server.address().port}/login`;
});

after(async () => {
    await new Promise((resolve, reject) =>
        server.close((erro) => (erro ? reject(erro) : resolve())),
    );
});

async function enviar(body) {
    const resposta = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    return { status: resposta.status, dados: await resposta.json() };
}

test('autentica um professor e retorna somente o nome', async () => {
    const { status, dados } = await enviar({ cpf: '12345678901', codigo: 'PROF123' });
    assert.equal(status, 200);
    assert.deepEqual(dados, { success: true, professor: { nome: 'Carlos Silva' } });
});

test('aceita CPF formatado e espaços no código', async () => {
    const { status, dados } = await enviar({ cpf: '987.654.321-00', codigo: ' PROF456 ' });
    assert.equal(status, 200);
    assert.equal(dados.professor.nome, 'Ana Maria');
});

test('rejeita credenciais inválidas', async () => {
    const { status, dados } = await enviar({ cpf: '12345678901', codigo: 'ERRADO' });
    assert.equal(status, 401);
    assert.equal(dados.success, false);
});

test('rejeita dados ausentes ou de tipo incorreto', async () => {
    for (const body of [{}, { cpf: '12345678901' }, { cpf: 123, codigo: 'PROF123' }]) {
        const { status } = await enviar(body);
        assert.equal(status, 400);
    }
});
