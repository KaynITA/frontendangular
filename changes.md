## Obiettivo
Aggiungere una **Login page** al progetto e impedire l’accesso alle pagine `/users` quando l’utente non è autenticato.

> Nota: questa è un’implementazione **demo** (senza backend). Serve a mostrare come strutturare login + guard + redirect in un’app Angular standalone.

## Cosa ho cambiato

- **Nuova rotta `/login`**
  - File: `src/app/app.routes.ts`
  - Aggiunta una route che carica la pagina di login via `loadComponent`.

- **Protezione della rotta `/users`**
  - File: `src/app/app.routes.ts`
  - Aggiunta una guard `canMatch` sulla route `users` per bloccare sia `/users` sia tutte le sue sotto-rotte (`/users/:id`, `/users/:id/edit`).

- **Nuovo servizio di autenticazione**
  - File: `src/app/services/auth.service.ts`
  - Gestisce lo stato `isAuthenticated` con una `signal` e persiste un token in `localStorage`.

- **Nuova guard di autenticazione**
  - File: `src/app/guards/auth.guard.ts`
  - Implementata come guard funzionale (`CanMatchFn`): se non autenticato ritorna un `UrlTree` verso `/login` con query param `redirect`.

- **Nuova pagina di login (standalone)**
  - File: `src/app/pages/login-page/login-page.{ts,html,scss}`
  - Form reattivo (Reactive Forms) con validazione required, gestione errore submit, stato “submitting” e redirect dopo login.

- **Aggiornata la topbar (UI)**
  - File: `src/app/app.{ts,html,scss}`
  - Mostra `Login` quando non autenticato, e `Home` + `Logout` quando autenticato.

## Perché l’ho cambiato così

- **`canMatch` su `/users`**: è il punto migliore per proteggere tutto il ramo di rotte lazy (`loadChildren`) senza dover mettere guard su ogni rotta figlia.
- **Servizio `AuthService` in `providedIn: 'root'`**: rende l’autenticazione disponibile ovunque senza configurazioni extra.
- **Persistenza su `localStorage`**: permette di mantenere lo stato di login anche ricaricando la pagina (demo semplice).
- **Redirect a URL richiesta**: migliora l’UX. Se un utente prova ad aprire direttamente `/users/3/edit`, dopo il login torna esattamente lì.

## Come funziona (implementazione)

### 1) Flusso di navigazione
- L’utente prova ad aprire una pagina sotto `/users`.
- La guard (`src/app/guards/auth.guard.ts`) controlla `AuthService.isAuthenticated()`.
  - Se **true**: permette la navigazione.
  - Se **false**: costruisce un `UrlTree` verso `/login` e aggiunge `?redirect=/users/...`.

### 2) Login
- La pagina `LoginPage` usa un form reattivo con `username` e `password` required.
- Alla submit:
  - Se invalid: `markAllAsTouched()` e stop.
  - Se valid: chiama `auth.login(...)`.
- `AuthService.login` (demo) **accetta qualsiasi coppia non vuota**, salva un token in `localStorage` e setta `isAuthenticated` a `true`.
- Dopo il login, `LoginPage` legge `redirect` dai query params e fa `navigateByUrl(redirect || '/users')`.

### 3) Logout
- Il pulsante `Logout` chiama `auth.logout()` (rimuove token e setta `isAuthenticated` a `false`) e reindirizza a `/login`.

## File coinvolti (riepilogo)
- `src/app/app.routes.ts`
- `src/app/guards/auth.guard.ts`
- `src/app/services/auth.service.ts`
- `src/app/pages/login-page/login-page.ts`
- `src/app/pages/login-page/login-page.html`
- `src/app/pages/login-page/login-page.scss`
- `src/app/app.ts`
- `src/app/app.html`
- `src/app/app.scss`

---

## Estensione successiva: Product page collegata a Users

### Cosa ho aggiunto
- **Nuova pagina prodotti**
  - File: `src/app/pages/product-page/product-page.{ts,html,scss}`
  - Pagina standalone con catalogo demo (card prodotto).

- **Nuova rotta `/products`**
  - File: `src/app/app.routes.ts`
  - Aggiunta route con `loadComponent` e stessa protezione auth (`canMatch`) usata per `/users`.

- **Collegamento da Users a Products**
  - File: `src/app/pages/users-home-page/users-home-page.{ts,html,scss}`
  - Inserito un link CTA “Vai alla pagina prodotti” nella hero della users page.

- **Navigazione topbar aggiornata**
  - File: `src/app/app.html`
  - Aggiunta voce `Products` quando l’utente è autenticato.

### Perché
- Rende la sezione prodotti raggiungibile in modo immediato dalla pagina utenti (richiesta di collegamento diretto).
- Mantiene una navigazione coerente: accesso sia dal contenuto (`users` page) sia dal menu globale (topbar).
- Applica la stessa logica di protezione auth anche ai prodotti.

---

## Preparazione per future API backend

### Cosa ho fatto adesso
- **Configurazione API centralizzata**
  - File: `src/app/config/api.config.ts`
  - Spostata la configurazione base URL/endpoints in un unico punto (`baseUrl`, `users`, `products`).

- **Users API resa configurabile**
  - File: `src/app/services/users-api.service.ts`
  - Rimosso URL hardcoded e collegato a `API_CONFIG`.

- **Nuovo layer prodotti pronto per backend**
  - File: `src/app/models/product.model.ts`
  - File: `src/app/services/products-api.service.ts`
  - File: `src/app/services/products.service.ts`
  - Separati:
    - livello API (`ProductsApiService`, HTTP reale)
    - livello applicativo (`ProductsService`, gestione stato/loading/error + fallback mock)

- **Product page adattata a caricamento asincrono**
  - File: `src/app/pages/product-page/product-page.{ts,html,scss}`
  - Ora usa `ProductsService` con stati UI (`loading`, `error`, `empty`), invece di array hardcoded in componente.

### Perché questa struttura aiuta il passaggio alle API del team backend
- Quando il backend consegna le API, in molti casi bastera:
  - aggiornare `API_CONFIG.baseUrl`
  - aggiornare `API_CONFIG.endpoints.products` (se necessario)
  - mettere `useMockProducts: false`
- La UI (`product-page`) non va riscritta, perche gia usa un service con contratto stabile.

### Come attivare le API reali appena disponibili
1. Apri `src/app/config/api.config.ts`
2. Imposta:
   - `baseUrl` al dominio backend (es. `https://api.tuodominio.it`)
   - `endpoints.products` al path corretto (es. `/v1/products`)
   - `features.useMockProducts` a `false`
3. Se il payload backend differisce dal modello `Product`, adatta la mappatura in `ProductsService` (o in `ProductsApiService`).

---

## Integrazione login/register con Swagger backend

- Documento API usato: [Swagger UI](http://82.165.174.28/api/docs)
- Spec OpenAPI usata per i payload: `POST /auth/login` e `POST /auth/register`

### Modifiche principali
- `src/app/config/api.config.ts`
  - aggiunti `authBaseUrl`, `endpoints.login`, `endpoints.register`
- `src/app/services/auth-api.service.ts`
  - nuovo service HTTP con:
    - `login({ email, password })`
    - `register({ name, surname, email, password, privacy_level })`
- `src/app/services/auth.service.ts`
  - login ora asincrono e reale via API (`access_token` salvato in `localStorage`)
  - aggiunto metodo `register(...)`
- `src/app/pages/login-page/login-page.{ts,html}`
  - il form usa `email` + `password` (allineato allo Swagger)
  - gestione errore in caso di risposta fallita
- `src/app/pages/register-page/register-page.{ts,html}`
  - il form ora invia il payload richiesto dallo Swagger
  - registrazione reale via API con redirect a `/login` al successo

