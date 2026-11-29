#!/usr/bin/env node

import { Command } from "commander";

import { registerInitCommand } from "./commands/init.js";
import { registerStatsCommand } from "./commands/stats.js";
import { registerTestCommand  } from "./commands/test.js"
import { registerFindCommand } from "./commands/find.js";
import { registerIndexCommand } from "./commands/index.js"

const program = new Command();

program
  .name("iris")
  .description("Local-first semantic file search engine")
  .version("0.1.0");

registerInitCommand(program);
registerStatsCommand(program);
registerTestCommand(program);
registerFindCommand(program);
registerIndexCommand(program)

program.parse();
