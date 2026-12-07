// Biodiversity & conservation laws by state / union territory.
// Kept out of the page component so the UI file stays readable.
const STATES = [

{
    stateName: "Andaman and Nicobar Islands",
    uniqueBiodiversity: [
    "Coral reefs",
    "Mangroves",
    "Endemic bird species like the Narcondam Hornbill and Nicobar Pigeon",
    "Diverse marine life"
    ],
    keyLawsAndRestrictions: [
    { title: "Wildlife Protection Act, 1972", description: "Applicable for wildlife protection.", link: "https://en.wikipedia.org/wiki/Wildlife_Protection_Act,_1972" },
    { title: "Biological Diversity Act, 2002", description: "For conservation of biological diversity.", link: "https://www.drishtiias.com/to-the-points/paper3/biological-diversity-act-2002" },
    { title: "Andaman and Nicobar Islands Forest Regulation, 1966", description: "Regulates forest management.", link: "https://www.indiacode.nic.in/bitstream/123456789/18989/1/1_9_6_6.pdf" }
    ],
    conservationEfforts: [
    "Establishment of marine national parks and wildlife sanctuaries",
    "Coral reef conservation projects",
    "Protection of nesting sites for sea turtles"
    ],
    locationFocus: { name: "Mahatma Gandhi Marine National Park", "coordinates": "11.5667° N, 92.5667° E" }
},
{
    stateName: "Andhra Pradesh",
    "uniqueBiodiversity": [
    "Eastern Ghats flora and fauna",
    "Endemic plants like Red Sanders (Pterocarpus santalinus)",
    "Diverse birdlife including Jerdon's Courser",
    "Significant mangrove ecosystems"
    ],
    keyLawsAndRestrictions: [
    { title: "Wildlife Protection Act, 1972", description: "Applicable for wildlife protection.", link: "https://en.wikipedia.org/wiki/Wildlife_Protection_Act,_1972" },
    { title: "Biological Diversity Act, 2002", description: "For conservation of biological diversity.", link: "https://www.indiacode.nic.in/bitstream/123456789/2046/4/a2003-18.pdf" },
    { title: "Andhra Pradesh Forest Act, 1967", description: "Regulates forest management.", link: "https://www.indiacode.nic.in/bitstream/123456789/16404/1/act_no_1_of_1967.pdf" }
    ],
    conservationEfforts: [
    "Tiger conservation in Nagarjuna Sagar-Srisailam Tiger Reserve",
    "Protection of mangrove forests",
    "Conservation of endemic flora"
    ],
    locationFocus: { name: "Nagarjuna Sagar-Srisailam Tiger Reserve", coordinates: "16.5000° N, 79.0000° E" }
},
{
    stateName: "Arunachal Pradesh",
    uniqueBiodiversity: [
    "Eastern Himalayan broadleaf forests",
    "Subalpine and alpine ecosystems",
    "Rich diversity of orchids",
    "Endangered species like the Red Panda and various pheasant species",
    "Home to the Namdapha flying squirrel"
    ],
    keyLawsAndRestrictions: [
    { title: "Arunachal Pradesh Forest Regulation Act, 1948", description: "Regulates forest management.", link: "https://arunachalforests.gov.in/acts-rules.html" },
    { title: "The Arunachal Pradesh Biodiversity Board", description: "Implements the Biological Diversity Act, 2002", link: "https://arunachalforests.gov.in/acts-rules.html" },
    { title: "Wildlife Protection Act, 1972", description: "Applicable in the state for protection of wildlife.", link: "https://en.wikipedia.org/wiki/Wildlife_Protection_Act,_1972" }
    ],
    conservationEfforts: [
    "Establishment of Namdapha National Park and other protected areas",
    "Community-based conservation programs",
    "Efforts to protect endangered species"
    ],
    locationFocus: { name: "Namdapha National Park", coordinates: "27.3333° N, 96.5000° E" }
},
{
    stateName: "Assam",
    uniqueBiodiversity: [
    "Brahmaputra Valley biodiversity",
    "One-horned rhinoceros",
    "Diverse primate species",
    "Rich avifauna"
    ],
    keyLawsAndRestrictions: [
    { title: "Assam Forest Regulation, 1891", description: "Regulates forest management.", link: "#" },
    { title: "Wildlife Protection Act, 1972", description: "Applicable for wildlife protection.", link: "https://en.wikipedia.org/wiki/Wildlife_Protection_Act,_1972" },
    { title: "Biological Diversity Act, 2002", description: "For conservation of biological diversity.", link: "https://arunachalforests.gov.in/acts-rules.html" }
    ],
    conservationEfforts: [
    "Rhino conservation in Kaziranga National Park",
    "Elephant conservation",
    "Protection of wetland ecosystems"
    ],
    locationFocus: { name: "Kaziranga National Park", coordinates: "26.5000° N, 93.2000° E" }
},
{
    stateName: "Bihar",
    uniqueBiodiversity: [
    "Gangetic plains biodiversity",
    "Various freshwater fish species",
    "Important habitat for migratory birds",
    "Presence of Gangetic dolphins"
    ],
    keyLawsAndRestrictions: [
    { title: "Bihar Forest Act, 1981", description: "Regulates forest management.", link: "#" },
    { title: "Wildlife Protection Act, 1972", description: "Applicable for wildlife protection.", link: "https://en.wikipedia.org/wiki/Wildlife_Protection_Act,_1972" },
    { title: "Biological Diversity Act, 2002", description: "For conservation of biological diversity.", link: "https://arunachalforests.gov.in/acts-rules.html" }
    ],
    conservationEfforts: [
    "Efforts to conserve Gangetic dolphins",
    "Protection of wetlands and bird sanctuaries",
    "Afforestation programs"
    ],
    locationFocus: { name: "Valmiki National Park", coordinates: "27.4000° N, 84.2500° E" }
},
{
    stateName: "Chandigarh",
    uniqueBiodiversity: [
    "Urban biodiversity",
    "Sukhna Lake ecosystem",
    "Variety of bird species",
    "Flora of the Shivalik foothills"
    ],
    keyLawsAndRestrictions: [
    { title: "Wildlife Protection Act, 1972", description: "Applicable for wildlife protection.", link: "https://en.wikipedia.org/wiki/Wildlife_Protection_Act,_1972" },
    { title: "Biological Diversity Act, 2002", description: "For conservation of biological diversity.", link: "https://arunachalforests.gov.in/acts-rules.html" },
    { title: "Chandigarh Forest Rules, 1954", description: "Regulates forest management.", link: "https://chandigarh.gov.in/sites/default/files/documents/dev-control.pdf" }
    ],
    conservationEfforts: [
    "Management of Sukhna Wildlife Sanctuary",
    "Urban greening initiatives",
    "Protection of local flora and fauna"
    ],
    locationFocus: { name: "Sukhna Wildlife Sanctuary", coordinates: "30.7418° N, 76.8281° E" }
},
{
    stateName: "Chhattisgarh",
    uniqueBiodiversity: [
    "Central Indian tropical moist and dry deciduous forests",
    "Wild buffalo",
    "Hill myna",
    "Rich tribal biodiversity knowledge"
    ],
    keyLawsAndRestrictions: [
    { title: "Chhattisgarh Forest Act, 1968", description: "Regulates forest management.", link: "#" },
    { title: "Wildlife Protection Act, 1972", description: "Applicable for wildlife protection.", link: "https://en.wikipedia.org/wiki/Wildlife_Protection_Act,_1972" },
    { title: "Biological Diversity Act, 2002", description: "For conservation of biological diversity.", link: "https://arunachalforests.gov.in/acts-rules.html" }
    ],
    conservationEfforts: [
    "Protection of wild buffalo",
    "Management of national parks and wildlife sanctuaries",
    "Community involvement in forest management"
    ],
    locationFocus: { name: "Kanger Valley National Park", coordinates: "18.8333° N, 82.0000° E" }
},
{
    stateName: "Dadra and Nagar Haveli and Daman and Diu",
    uniqueBiodiversity: [
    "Western Ghats influence",
    "Moist deciduous forests",
    "Coastal ecosystems",
    "Variety of avifauna"
    ],
    keyLawsAndRestrictions: [
    { title: "Indian Forest Act, 1927 (as applicable)", description: "Regulates forest management.", link: "#" },
    { title: "Wildlife Protection Act, 1972", description: "Applicable for wildlife protection.", link: "https://en.wikipedia.org/wiki/Wildlife_Protection_Act,_1972" },
    { title: "Biological Diversity Act, 2002", description: "For conservation of biological diversity.", link: "https://arunachalforests.gov.in/acts-rules.html" }
    ],
    conservationEfforts: [
    "Protection of forest areas",
    "Coastal conservation efforts",
    "Wildlife management in sanctuaries"
    ],
    locationFocus: { name: "Daman Ganga Wildlife Sanctuary", coordinates: "20.2833° N, 73.0167° E" }
},
{
    stateName: "Delhi",
    uniqueBiodiversity: [
    "Ridge biodiversity",
    "Urban forests",
    "Variety of bird species in urban and peri-urban areas",
    "Yamuna River biodiversity"
    ],
    keyLawsAndRestrictions: [
    { title: "Delhi Forest Act, 1994", description: "Regulates forest management.", link: "#" },
    { title: "Wildlife Protection Act, 1972", description: "Applicable for wildlife protection.", link: "https://en.wikipedia.org/wiki/Wildlife_Protection_Act,_1972" },
    { title: "Biological Diversity Act, 2002", description: "For conservation of biological diversity.", link: "https://arunachalforests.gov.in/acts-rules.html" }
    ],
    conservationEfforts: [
    "Development and management of biodiversity parks",
    "Afforestation efforts in the Delhi Ridge",
    "Yamuna River conservation projects"
    ],
    locationFocus: { name: "Asola Bhatti Wildlife Sanctuary", coordinates: "28.4667° N, 77.2000° E" }
},
{
    stateName: "Goa",
    uniqueBiodiversity: [
    "Western Ghats biodiversity hotspot",
    "Endemic flora and fauna",
    "Coastal and marine biodiversity",
    "Rich diversity of birds"
    ],
    keyLawsAndRestrictions: [
    { title: "Goa, Daman and Diu Forest Act, 1984", description: "Regulates forest management.", link: "#" },
    { title: "Wildlife Protection Act, 1972", description: "Applicable for wildlife protection.", link: "https://en.wikipedia.org/wiki/Wildlife_Protection_Act,_1972" },
    { title: "Biological Diversity Act, 2002", description: "For conservation of biological diversity.", link: "https://arunachalforests.gov.in/acts-rules.html" }
    ],
    conservationEfforts: [
    "Protection of Western Ghats forests",
    "Conservation of coastal ecosystems",
    "Wildlife sanctuaries and national parks"
    ],
    locationFocus: { name: "Bhagwan Mahavir Wildlife Sanctuary and Mollem National Park", coordinates: "15.3333° N, 74.2000° E" }
},
{
    stateName: "Gujarat",
    uniqueBiodiversity: [
    "Gir Forest (Asiatic lions)",
    "Coastal and marine biodiversity in the Gulf of Kutch",
    "Rann of Kutch (unique desert ecosystem)",
    "Diverse birdlife"
    ],
    keyLawsAndRestrictions: [
    { title: "Gujarat Forest Act, 1927 (as applicable)", description: "Regulates forest management.", link: "#" },
    { title: "Wildlife Protection Act, 1972", description: "Applicable for wildlife protection.", link: "https://en.wikipedia.org/wiki/Wildlife_Protection_Act,_1972" },
    { title: "Biological Diversity Act, 2002", description: "For conservation of biological diversity.", link: "https://arunachalforests.gov.in/acts-rules.html" }
    ],
    conservationEfforts: [
    "Asiatic lion conservation project",
    "Marine protected areas in the Gulf of Kutch",
    "Conservation efforts in the Rann of Kutch"
    ],
    locationFocus: { name: "Gir National Park", coordinates: "21.1333° N, 70.8333° E" }
},
{
    stateName: "Haryana",
    uniqueBiodiversity: [
    "Northern plains biodiversity",
    "Wetlands and bird habitats",
    "Relict Aravali vegetation",
    "Diverse agricultural biodiversity"
    ],
    keyLawsAndRestrictions: [
    { title: "Indian Forest Act, 1927 (as applicable)", description: "Regulates forest management.", link: "#" },
    { title: "Wildlife Protection Act, 1972", description: "Applicable for wildlife protection.", link: "https://en.wikipedia.org/wiki/Wildlife_Protection_Act,_1972" },
    { title: "Biological Diversity Act, 2002", description: "For conservation of biological diversity.", link: "https://arunachalforests.gov.in/acts-rules.html" }
    ],
    conservationEfforts: [
    "Management of Sultanpur National Park (bird sanctuary)",
    "Afforestation programs",
    "Wetland conservation"
    ],
    locationFocus: { name: "Sultanpur National Park", coordinates: "28.4717° N, 76.8950° E" }
},
{
    stateName: "Himachal Pradesh",
    uniqueBiodiversity: [
    "Western Himalayan biodiversity",
    "Temperate and alpine forests",
    "Variety of medicinal plants",
    "Snow leopard habitat"
    ],
    keyLawsAndRestrictions: [
    { title: "Himachal Pradesh Forest Act, 1968", description: "Regulates forest management.", link: "#" },
    { title: "Wildlife Protection Act, 1972", description: "Applicable for wildlife protection.", link: "https://en.wikipedia.org/wiki/Wildlife_Protection_Act,_1972" },
    { title: "Biological Diversity Act, 2002", description: "For conservation of biological diversity.", link: "https://arunachalforests.gov.in/acts-rules.html" }
    ],
    conservationEfforts: [
    "Snow leopard conservation projects",
    "Protection of high-altitude ecosystems",
    "Conservation of medicinal plants"
    ],
    locationFocus: { name: "Great Himalayan National Park", coordinates: "31.7667° N, 77.5000° E" }
},
{
    stateName: "Jammu and Kashmir",
    uniqueBiodiversity: [
    "Western Himalayan biodiversity",
    "High-altitude wetlands",
    "Variety of endemic flora and fauna",
    "Habitat for the Kashmir stag (Hangul)"
    ],
    keyLawsAndRestrictions: [
    { title: "Jammu and Kashmir Forest Act, 1930", description: "Regulates forest management.", link: "#" },
    { title: "Wildlife Protection Act, 1972", description: "Applicable for wildlife protection.", link: "https://en.wikipedia.org/wiki/Wildlife_Protection_Act,_1972" },
    { title: "Biological Diversity Act, 2002", description: "For conservation of biological diversity.", link: "https://arunachalforests.gov.in/acts-rules.html" }
    ],
    conservationEfforts: [
    "Hangul conservation project",
    "Protection of high-altitude wildlife",
    "Wetland conservation"
    ],
    locationFocus: { name: "Dachigam National Park", coordinates: "34.1000° N, 75.0833° E" }
},


        //this is starting
        {
            stateName: "Uttarakhand",
            uniqueBiodiversity: [
                "Western Himalayan Subalpine Forests",
                "Alpine Meadows",
                "Rare medicinal plants",
                "Endangered species like the Snow Leopard and Himalayan Monal",
                "Diverse orchid species",
            ],
            keyLawsAndRestrictions: [
                {
                    title: "The Wildlife Protection Act, 1972",
                    description: "Provides the framework for the protection of wild animals, birds and plants.",
                    link: "https://en.wikipedia.org/wiki/Wildlife_Protection_Act,_1972",
                },
                {
                    title: "The Forest Act, 1927",
                    description: "Governs the conservation of forests and regulation of the transit of forest produce.",
                    link: "https://en.wikipedia.org/wiki/Indian_Forest_Act,_1927",
                },
                {
                    title: "Uttarakhand Biodiversity Board",
                    description: "Implements the Biological Diversity Act, 2002",
                    link: "https://ukbiodiversityboard.org/",
                },
            ],
            conservationEfforts: [
                "Establishment of National Parks and Wildlife Sanctuaries",
                "Project Tiger and other species-specific programs",
                "Community-based conservation initiatives",
            ],
            locationFocus: { name: "Reserve Forest Range Ranik", coordinates: "29.6565° N, 79.4187° E" }
        },
        {
            stateName: "Kerala",
            uniqueBiodiversity: [
                "Tropical rainforests of the Western Ghats",
                "Backwaters and coastal ecosystems",
                "Diverse spice plantations",
                "Endangered species like the Nilgiri Tahr and Lion-tailed Macaque",
                "A variety of fish and bird species"
            ],
            keyLawsAndRestrictions: [
                {
                    title: "Kerala Forest Act, 1961",
                    description: "Regulates forest management and conservation in Kerala.",
                    link: "https://forest.kerala.gov.in/"
                },
                {
                    title: "Kerala Conservation of Biodiversity Rules, 2004",
                    description: "Implements the Biological Diversity Act, 2002 in Kerala.",
                    link: "https://www.keralabiodiversity.org/"
                },
                {
                title: "The Kerala State Biodiversity Board",
                description: "Works for the conservation of biological diversity",
                link: "https://www.keralabiodiversity.org/"
                }
            ],
            conservationEfforts: [
                "Establishment of Wildlife Sanctuaries and National Parks (e.g., Eravikulam National Park, Periyar National Park)",
                "Conservation of mangroves and backwaters",
                "Sustainable tourism initiatives",
            ],
            locationFocus: { name: "Silent Valley National Park", coordinates: "11.0667° N, 76.4167° E" }
        },
        
        
        {
            stateName: "Maharashtra",
            uniqueBiodiversity: [
                "Western Ghats biodiversity hotspot",
                "Deccan Plateau ecosystems",
                "Coastal and marine biodiversity",
                "Endangered species like the tiger and Indian giant squirrel",
                "Variety of medicinal plants"
            ],
            keyLawsAndRestrictions: [
                {
                    title: "Maharashtra Forest Act, 1927",
                    description: "Governs forest management and conservation.",
                    link: "https://mahaforest.gov.in/index.php/codemanual"
                },
                {
                  title: "Maharashtra State Biodiversity Board",
                  description: "Implements the Biological Diversity Act, 2002",
                  link: "https://mahaforest.gov.in/index.php/codemanual"
                },
                {
                  title: "Wildlife Protection Act, 1972",
                  description: "Applicable for protection of wildlife.",
                  link: "https://en.wikipedia.org/wiki/Wildlife_Protection_Act,_1972"
                }
            ],
            conservationEfforts: [
                "Establishment of Tiger Reserves (e.g., Tadoba-Andhari Tiger Reserve)",
                "Protection of marine biodiversity",
                "Community-based conservation initiatives",
            ],
            locationFocus: {name: "Western Ghats", coordinates: "16.0000° N, 75.0000° E"}
        }
    ];

export const stateLaws = [...STATES].sort((a, b) => a.stateName.localeCompare(b.stateName));
