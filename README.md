# ZMANAGE_MAINTENANCE_ORDERS_UI

Interfejs użytkownika aplikacji **Zarządzanie zleceniami konserwacyjnymi** (Manage Maintenance Orders),
zbudowany w **SAP Fiori Elements** (szablon List Report / Object Page, OData V4, motyw `sap_horizon`).

Aplikacja korzysta z usługi `ZUI_TS_MAINTENANCE_ORDER` obiektu biznesowego RAP, który znajduje się
w osobnym repozytorium:
[ZMANAGE_MAINTENANCE_ORDERS](https://github.com/TimopheySafonov1/ZMANAGE_MAINTENANCE_ORDERS).
Projekt powstał w ramach przedmiotu [Projekt inżynierski](https://usosweb.vistula.edu.pl/kontroler.php?_action=katalog2/przedmioty/pokazPrzedmiot&prz_kod=OII7NP002OI).

> Kod źródłowy znajduje się w gałęzi [`sap-rap-plant-maintenance`](https://github.com/TimopheySafonov1/ZMANAGE_MAINTENANCE_ORDERS_UI/tree/sap-rap-plant-maintenance).

## Funkcje

- **Lista zleceń** z filtrami (rodzaj zlecenia, obiekt techniczny, zakład planowania, priorytet),
  sortowaniem malejąco po numerze zlecenia i wersjami roboczymi na początku listy.
- **Strona obiektu zlecenia** z sekcjami operacji, kosztów i załączników oraz nagłówkiem pokazującym
  status, koszty planowane i rzeczywiste oraz pracę wewnętrzną (planowaną i rzeczywistą) na wykresach.
- **Strony operacji i pozycji** z komponentami i pomocami produkcyjnymi (PRT); pomoc wyszukiwania
  pokazuje aktualne stany magazynowe.
- **Akcje** zwolnienia i zakończenia zlecenia oraz potwierdzenia operacji, dostępne tylko wtedy,
  gdy pozwala na to stan zlecenia.
- **Daty rewizji**: po wybraniu rewizji aplikacja proponuje przepisanie jej dat do zlecenia i pozwala
  wybrać, którą datę zakończenia zapisać (z rewizji czy z ostatniej operacji).
- **Podgląd załączników** (obrazy, wideo, audio, PDF) bezpośrednio w aplikacji.
- **Walidacja przy powrocie** z podstrony: błędy komponentów i PRT są pokazywane, zanim użytkownik
  opuści stronę.
- **Język polski i angielski**; domyślnie aplikacja uruchamia się po polsku.

## Struktura

| Ścieżka | Zawartość |
| --- | --- |
| `webapp/manifest.json` | Konfiguracja aplikacji, stron i usługi OData |
| `webapp/annotations/annotation.xml` | Lokalne adnotacje UI (kolumny, sekcje, pola) |
| `webapp/ext/controller` | Rozszerzenia kontrolerów strony zlecenia, operacji i pozycji |
| `webapp/ext/handler` | Logika rozszerzeń: daty rewizji, podgląd załączników, stany magazynowe, walidacja |
| `webapp/ext/fragment` | Fragmenty XML nagłówka i podglądu załączników |
| `webapp/i18n` | Teksty w języku polskim i angielskim |
| `webapp/test` | Testy integracyjne OPA |

## Uruchomienie

Wymagany jest Node.js w wersji LTS oraz dostęp do systemu SAP BTP ABAP Environment z opublikowaną
usługą `ZUI_TS_MAINTENANCE_ORDER`.

```
npm install
npm start
```

| Skrypt | Opis |
| --- | --- |
| `npm start` | Uruchamia aplikację z danymi z systemu (po polsku) |
| `npm run start-mock` | Uruchamia aplikację na danych testowych (mock) |
| `npm run int-test` | Uruchamia testy integracyjne OPA na danych testowych |
| `npm run lint` | Sprawdza kod ESLintem |
| `npm run build` | Buduje aplikację do katalogu `dist` |
| `npm run deploy` | Wdraża aplikację do Cloud Foundry (repozytorium HTML5) |

## Autor

Timophey Safonov
