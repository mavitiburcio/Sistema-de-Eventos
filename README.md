# 📌 Sistema de Eventos

Sistema web para gerenciamento de eventos, participantes e regras de check-in, desenvolvido com foco em organização, validação de regras e experiência do usuário.

## 🌐 Deploy (Vercel)

[![Deploy](https://img.shields.io/badge/Deploy-Vercel-black?logo=vercel&logoColor=white)](https://sistema-de-eventos-sable.vercel.app)

➡️ **Link do sistema:** https://sistema-de-eventos-sable.vercel.app

## Pré-requisitos:

Antes de começar, verifique se você possui as seguintes ferramentas instaladas em sua máquina:

✅ Node.js (versão 18 ou superior)

✅ NPM ou Yarn

## Passo 1️⃣: Clonar o repositório

Comece clonando este repositório para sua máquina local. Para clonar o repositório, clique no botão "Clone" acima ou execute o seguinte comando no terminal:

```bash
git clone https://github.com/mavitiburcio/Sistema-de-Eventos.git
```

Isso criará uma cópia local do repositório em seu ambiente.

## Passo 2️⃣: Instalar as dependências

Navegue até o diretório do projeto:

```bash
cd Sistema-de-Eventos
```

Instale as dependências:

```bash
npm install
```


## Passo 3️⃣: Iniciar o projeto

Execute o seguinte comando para iniciar o servidor de desenvolvimento:

```bash
npm run dev
```

## Passo 4️⃣: Acessar o sistema

Após iniciar o projeto, acesse no navegador:

```bash
http://localhost:3000
```

## 🎯 Funcionalidades do Sistema  

- Cadastro e gerenciamento de eventos

- Controle de participantes

- Transferência entre eventos

- Configuração de regras de check-in por evento

- Validação automática de janelas de tempo

- Bloqueio de conflitos críticos

- Proteção contra perda de alterações não salvas

## 🛠️ Tecnologias Utilizadas 

- Next.js (App Router)

- React

- TypeScript

- Context API

- TailwindCSS

- ShadCN/UI

- Lucide Icons

- Sonner (Toast)

- Armazenamento via LocalStorage (simulação de backend)

## 🛡️ Proteções Implementadas 

- Bloqueio de troca de evento com alterações não salvas

- Confirmação antes de salvar

- Indicador visual de alterações pendentes

- Alertas visuais para conflitos críticos

## 🚀 Possíveis Melhorias Futuras 

- Integração com backend real

- Autenticação de usuários

- Leitura real de QR Code

- Dashboard analítico

- Persistência via banco de dados
