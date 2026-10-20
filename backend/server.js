const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());

const PORT = Number(process.env.PORT) || 3000;

app.post('/login', (req, res) => {
    const { cpf, codigo } = req.body;

    if (typeof cpf !== 'string' || typeof codigo !== 'string' || !cpf.trim() || !codigo.trim()) {
        return res.status(400).json({ success: false, message: 'CPF e Código são obrigatórios.' });
    }

    try {
        const dataPath = path.join(__dirname, 'professores.json');
        const rawData = fs.readFileSync(dataPath, 'utf8');
        const professores = JSON.parse(rawData);

        const professor = professores.find(
            (p) => p.cpf === cpf.replace(/\D/g, '') && p.codigo === codigo.trim()
        );

        if (professor) {
            return res.status(200).json({ success: true, professor: { nome: professor.nome } });
        } else {
            return res.status(401).json({ success: false, message: 'CPF ou Código incorretos.' });
        }
    } catch (error) {
        console.error('Erro ao ler o arquivo JSON:', error);
        return res.status(500).json({ success: false, message: 'Erro interno no servidor.' });
    }
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Servidor rodando na porta ${PORT}`);
    });
}

module.exports = app;
