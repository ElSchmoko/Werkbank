# Nachrichten nach draußen

- **Bis zur Freigabe wird nichts gesendet.** Der Prototyp zeigt eine Vorschau („Diese E-Mail würde gesendet“).
- Versand über Power Automate mit einem Standard-Connector oder über das Postfach der Abteilung. Absender, Antwortadresse und Texte sind freigegeben.
- Texte liegen in der Verwaltung und sind dort änderbar, mit Platzhaltern (`{Name}`, `{Termin}`) und Vorschau.
- Jede Nachricht hat einen Auslöser, eine empfangende Person und eine Zeile im Versandprotokoll (wann, welcher Text, Ergebnis).
- **Doppelt senden ist ausgeschlossen:** erst als „gesendet“ markieren, wenn es geklappt hat, und vor dem Senden prüfen.
- Testmodus: Alles geht an eine Testadresse, der Betreff beginnt mit „[Test]“.
- An mehrere Menschen nie mit offenem Verteiler. Keine sensiblen Angaben in Betreff oder Text, stattdessen ein Link in die App.
- Flows als importierbares Paket liefern und Schritt für Schritt beschreiben. Die App zeigt, wenn ein Lauf fehlgeschlagen ist.

## Vor der Übergabe prüfen

- [ ] Im Testmodus verlässt nichts das Haus.
- [ ] Zweimal klicken sendet einmal.
- [ ] Fehlgeschlagenes ist sichtbar und lässt sich wiederholen.
