/** The program plus one call: the first test that the broken code gets wrong. Used for the step-by-step view. */
export const demo = (c, k, n) => c[k][n].trimEnd() + '\n\nprint(solve(' + c.tests[Math.max(0, c[k].got.findIndex((g, i) => g.replaceAll('"', "'") !== c.tests[i][1].replaceAll('"', "'")))][0] + '))'
export const demos = D => [...D.bugs, ...D.guided].filter(c => c.py && !c.pre).flatMap(c => ['bug', 'fix'].map(n => demo(c, 'py', n)))
