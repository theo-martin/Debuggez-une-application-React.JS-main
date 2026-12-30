import { vi } from "vitest";

// Les tests existants (époque CRA/Jest) utilisent l'API globale `jest`
// (jest.fn(), etc.). On l'alias sur l'équivalent Vitest `vi` pour ne pas
// avoir à modifier les fichiers de test.
globalThis.jest = vi;
