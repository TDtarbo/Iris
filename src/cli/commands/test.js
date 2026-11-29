const registerTestCommand = (program) => {
    program
        .command("yoo")
        .description("[This is the Test Command]")
        .argument("[args]")
        .option("--s", "safe mode enabled")
        .option("--f", "force mode enabled")
        .action((args, options) => {
            console.log("called command yoo")


            if(options.s) {
                console.log("safe enabled")
            }
            if(options.f){
                console.log("force enabled")
            }

            if (args) {
                console.log(args);
            }

        })
}

export { registerTestCommand };