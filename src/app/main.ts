import { exampleProgram } from "../modules/example/example.js";

// Keep the composition root small. Add runtime services and Layers here as the
// application grows; feature modules should remain independently testable.
export const program = exampleProgram("replace this example module");
