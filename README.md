# Demo Apollo Client - Articles

Application front React en JavaScript pour le backend `backend-articles-apollo`.

## Objectif du TP

- Connecter React a un backend GraphQL avec `ApolloProvider`.
- Lire des donnees avec `useQuery`.
- Envoyer des mutations avec `useMutation`.
- Observer la mise a jour du cache Apollo apres creation, edition, like et suppression.
- Comprendre quand utiliser `refetchQueries`, `optimisticResponse` et `cache.modify`.

## Demarrage

Dans un premier terminal :

```bash
cd ../backend-articles-apollo
npm run start:dev
```

Dans un second terminal :

```bash
npm install
npm run dev
```

Par defaut le front appelle `http://localhost:3000/graphql`.
Pour changer l'URL :

```bash
VITE_GRAPHQL_URL=http://localhost:3000/graphql npm run dev
```

## Parcours de demo

1. Ouvrir la liste des articles : requete `GetArticles`.
2. Cliquer sur un article : requete `GetArticle` avec le champ relationnel `comments`.
3. Ajouter un commentaire : mutation `CreateComment` puis `cache.modify`.
4. Liker un article : mutation `LikeArticle` avec `optimisticResponse`.
5. Creer ou modifier un article : mutation puis normalisation automatique dans le cache Apollo.
6. Supprimer un article : eviction du cache puis refetch de la liste paginee.
