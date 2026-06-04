# DerivTransfer

Interface de transfert entre comptes Deriv via l'API [`paymentagent_transfer`](https://legacy-api.deriv.com/api-explorer/#paymentagent_transfer).

## Prérequis

- Token API Deriv avec le scope **Payments**
- Le compte source doit être un **Payment Agent** approuvé

## Installation

```bash
npm install
npm run dev
```

## Utilisation

1. Saisissez votre **API Token** (scope `payments`) et connectez-vous
2. Renseignez le **loginid du destinataire** (ex: `CR1234567`)
3. Entrez le **montant** et optionnellement une **description**
4. Cochez **Dry run** pour valider sans exécuter, ou décochez pour un transfert réel
5. Cliquez sur **Valider** ou **Transférer**

Les destinataires déjà utilisés sont automatiquement sauvegardés et proposés en autocomplétion.

## Stack

- React 19 + TypeScript
- Vite
- WebSocket (API Deriv)
- Thème sombre inspiré de Deriv
