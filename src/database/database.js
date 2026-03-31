import dotenv from 'dotenv';
dotenv.config();

import dns from 'dns';
dns.setDefaultResultOrder('ipv4first');

import fs from 'fs';
import pkg from 'pg';

const { Client } = pkg;

const client = new Client({
  connectionString: process.env.BancoDados,
  ssl: {
    rejectUnauthorized: false,
  },
});

async function runSQL() {
  try {
    const sql = fs.readFileSync('./src/database/banco.sql', 'utf8');

    await client.connect();
    console.log('📦 Conectado ao banco');

    await client.query(sql);
    console.log('✅ Script executado com sucesso');
  } catch (error) {
    console.error('❌ Erro ao executar SQL:', error);
  } finally {
    await client.end();
    console.log('🔌 Conexão encerrada');
  }
}

runSQL();
