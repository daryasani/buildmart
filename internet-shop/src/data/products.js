export const products = [
    {
        id: 1,
        name: 'Exterior Paint Set',
        rating: 4.5,
        price: 45.99, 
        image: 'https://images.unsplash.com/photo-1673297821205-e0575bbc2ab7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYWludCUyMGNhbnMlMjBjb25zdHJ1Y3Rpb24lMjBzdXBwbGllc3xlbnwxfHx8fDE3NzExODUyNzN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
        description: 'Professional-grade exterior paint set designed to withstand harsh weather conditions. This premium paint offers excellent coverage, durability, and color retention. Perfect for residential and commercial exterior surfaces.',
        technical_specificationsID: 1
    },

    {
        id: 2,
        name: 'Plywood Sheets',
        rating: 4.5,
        price: 52.99, 
        image: 'https://images.unsplash.com/photo-1704167674713-649193461719?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwbHl3b29kJTIwc2hlZXRzJTIwY29uc3RydWN0aW9uJTIwbWF0ZXJpYWx8ZW58MXx8fHwxNzcxMDczNjEzfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
        description: 'Versatile construction-grade plywood sheets suitable for a wide range of applications. These sheets are engineered for strength and dimensional stability, perfect for subfloors, roofing, walls, and general construction.',
        technical_specificationsID: 2
    },

    {
        id: 3 ,
        name: 'Premium Cement Bags',
        rating: 5.0,
        price: 24.99, 
        image: 'https://images.unsplash.com/photo-1718117075248-3d3c3cd65264?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb25zdHJ1Y3Rpb24lMjBjZW1lbnQlMjBiYWdzJTIwd2FyZWhvdXNlfGVufDF8fHx8MTc3MTE4NDE1OHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
        description: 'High-quality Portland cement bags designed for heavy-duty construction projects. Our premium cement offers exceptional strength, durability, and workability. Ideal for foundations, structural work, and general concrete applications. Each bag contains precisely measured and tested cement that meets international quality standards.',
        technical_specificationsID: 3
    },

    {
        id: 4,
        name: 'Premium Lumber Planks',
        rating: 4.5,
        price: 89.99, 
        image: 'https://images.unsplash.com/photo-1764025390519-1ccc15d719a8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidWlsZGluZyUyMG1hdGVyaWFscyUyMHdvb2QlMjBsdW1iZXIlMjBwbGFua3N8ZW58MXx8fHwxNzcxMTg1MjcyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
        description: 'Premium kiln-dried lumber planks perfect for all your woodworking and construction needs. These high-grade wooden planks are carefully selected for strength and appearance. Suitable for framing, decking, furniture making, and various carpentry projects.',
        technical_specificationsID: 4
    },

    {
        id: 5,
        name: 'Red Clay Bricks',
        rating: 4.0,
        price: 0.89, 
        image: 'https://images.unsplash.com/photo-1761358270922-5a4df4ab9782?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb25zdHJ1Y3Rpb24lMjBicmlja3MlMjByZWQlMjBzdGFja3xlbnwxfHx8fDE3NzExODUyNzJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
        description: 'Traditional red clay bricks manufactured to the highest standards. These durable bricks are perfect for walls, patios, pathways, and architectural features. Fire-hardened for exceptional strength and weather resistance.',
        technical_specificationsID: 5
    },

    {
        id: 6,
        name: 'Steel I-Beams',
        rating: 5.0,
        price: 349.99, 
        image: 'https://images.unsplash.com/photo-1707236527163-bd3478178466?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdGVlbCUyMGJlYW1zJTIwY29uc3RydWN0aW9uJTIwbWV0YWx8ZW58MXx8fHwxNzcxMTg1MjcyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
        description: 'Heavy-duty structural steel I-beams engineered for maximum load-bearing capacity. These professional-grade beams are essential for large construction projects, building frames, and structural support applications.',
        technical_specificationsID: 6
    },

]


export const technical_specifications = {
    1: {
        specs: [
            { name: "VOLUME", value: "5 gallons total" },
            { name: "COVERAGE", value: "400 sq ft per gallon" },
            { name: "DRY TIME", value: "2-4 hours" },
            { name: "TYPE", value: "100% Acrylic Latex" },
            { name: "FINISH", value: "Satin" },
            { name: "COLORS", value: "Assorted neutral tones" }
        ]
    },

    2: {
        specs: [
            { name: "DIMENSIONS", value: "4' x 8'" },
            { name: "GRADE", value: "CDX" },
            { name: "EXPOSURE", value: "Exterior grade" },
            { name: "THICKNESS", value: "3/4 inch" },
            { name: "PLIES", value: "7-ply construction" },
            { name: "VENEER", value: "Softwood" }
        ]
    },

    3: {
        specs: [
            { name: "WEIGHT", value: "50 lbs per bag" },
            { name: "COMPRESSIVE STRENGTH", value: "3500 PSI at 28 days" },
            { name: "COVERAGE", value: "Approximately 0.45 cubic feet" },
            { name: "TYPE", value: "Portland Cement Type I/II" },
            { name: "SETTING TIME", value: "2-4 hours initial set" },
            { name: "STORAGE LIFE", value: "6 months in sealed bag" }
        ]
    },

    4: {
        specs: [
            { name: "DIMENSIONS", value: '2" x 6" x 8\'' },
            { name: "GRADE", value: "Premium Select" },
            { name: "TREATMENT", value: "Pressure-treated option available" },
            { name: "WOOD TYPE", value: "Douglas Fir" },
            { name: "MOISTURE CONTENT", value: "15% kiln-dried" },
            { name: "QUANTITY", value: "Sold individually" }
        ]
    },

    5: {
        specs: [
            { name: "DIMENSIONS", value: '8" x 4" x 2.25"' },
            { name: "COMPRESSIVE STRENGTH", value: "3000+ PSI" },
            { name: "COLOR", value: "Classic red" },
            { name: "MATERIAL", value: "Fire-hardened clay" },
            { name: "WATER ABSORPTION", value: "Less than 8%" },
            { name: "WEIGHT", value: "4.5 lbs per brick" }
        ]
    },

    6: {
        specs: [
            { name: "LENGTH", value: '20 feet' },
            { name: "MATERIAL", value: "ASTM A992 Grade 50 Steel" },
            { name: "YIELD STRENGTH", value: "50 ksi" },
            { name: "PROFILE", value: "W10x49" },
            { name: "WEIGHT", value: "980 lbs" },
            { name: "FINISH", value: "Mill finish" }
        ]
    }

}


