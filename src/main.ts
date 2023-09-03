const EXIT_SUCCESS: number = 0;
const EXIT_FAILURE: number = 1;

function main(argc: number, argv: string[]): number {

    console.log(argv);

    if(argc !== 2) {
        console.error("Incorrect usage. Correct usage is:\nteddy <file.ty>");
        return EXIT_FAILURE;
    }

    return EXIT_SUCCESS;
}

main(process.argv.length, process.argv);

