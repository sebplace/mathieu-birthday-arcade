import test from "node:test";
import assert from "node:assert/strict";
import { questions, secretCode, advanceCode, readProgress } from "./game.mjs";

test("les trésors du quiz ont chacun une réponse valide", () => {
  for (const question of questions) {
    assert.ok(question.choices[question.answer]);
    assert.equal(new Set(question.choices).size, question.choices.length);
  }
});

test("aucune question ne contient sa bonne réponse", () => {
  for (const question of questions) {
    assert.ok(!question.question.toLocaleLowerCase("fr").includes(question.choices[question.answer].toLocaleLowerCase("fr")), question.question);
  }
});

test("les indices des questions signalées ne révèlent pas leur réponse", () => {
  const jurassic = questions.find(question => question.work === "Jurassic Park");
  assert.match(jurassic.question, /1993/);
  assert.doesNotMatch(jurassic.question, /jurassic|hammond/i);
  const mana = questions.find(question => question.work === "Secret of Mana");
  assert.doesNotMatch(mana.question, /mana/i);
  const bond = questions.find(question => question.work === "GoldenEye 007");
  assert.notEqual(bond.choices[bond.answer], "James Bond");
  const ghostbusters = questions.find(question => question.work === "Ghostbusters");
  assert.notEqual(ghostbusters.choices[ghostbusters.answer], "Des fantômes");
  const pokemon = questions.find(question => question.work === "Pokémon");
  assert.ok(pokemon.choices.includes("Voltali") && pokemon.choices.includes("Élektek"));
});

test("les deux variantes du code secret sont acceptées avec progression et reprise", () => {
  for (const ending of [["a", "b"], ["b", "a"]]) {
    const keys = [...secretCode.slice(0, 8), ...ending];
    let sequence = [];
    for (const [index, key] of keys.entries()) {
      const result = advanceCode(sequence, key);
      assert.equal(result.unlocked, index === keys.length - 1);
      assert.equal(result.sequence.length, index + 1);
      sequence = result.sequence;
    }
  }
  const result = advanceCode(["ArrowUp", "ArrowUp"], "ArrowUp");
  assert.deepEqual(result.sequence, ["ArrowUp", "ArrowUp"]);
});

test("le code secret fonctionne après une fausse entrée et seulement en entier", () => {
  let sequence = ["a"];
  for (const [index, key] of secretCode.entries()) {
    const result = advanceCode(sequence, key);
    assert.equal(result.unlocked, index === secretCode.length - 1);
    sequence = result.sequence;
  }
  assert.equal(advanceCode(secretCode.slice(0, -1), "b").unlocked, false);
});

test("la progression invalide est nettoyée sans perdre les trésors valides", () => {
  assert.deepEqual(readProgress({ score: -3, found: [1, 1, -1, 999, "2", 3], secret: "yes" }),
    { score: 0, found: [1, 3], secret: false });
  assert.deepEqual(readProgress(null), { score: 0, found: [], secret: false });
  assert.equal(readProgress({ score: 1e12 }).score, 999999);
});
