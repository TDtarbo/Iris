const registerTestCommand = (program) => {
    program
        .command("yoo")
        .description("[This is the Test Command]")
        .action(() => {
            console.log("called command yoo")
        })
}

export { registerTestCommand };