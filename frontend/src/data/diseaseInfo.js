
const diseaseInfo = {
  "Tomato___Bacterial_spot": {
    name: "Bacterial Spot",
    color: "#D97706",
    lightColor: "#FEF3C7",
    risk: "High attention",
    overview:
      "Bacterial spot is a plant disease caused by Xanthomonas bacteria. It can affect tomato leaves, stems and fruits.",
    symptoms: [
      "Small dark, water-soaked spots on leaves.",
      "Spots may develop yellow halos.",
      "Severe infections can cause leaves to yellow and fall.",
      "Raised or scabby spots may appear on fruits."
    ],
    actions: [
      "Remove heavily infected plant material where practical.",
      "Avoid handling plants when foliage is wet.",
      "Avoid overhead irrigation that spreads bacterial droplets.",
      "Use clean tools and follow locally approved disease-management guidance."
    ],
    prevention: [
      "Use certified disease-free seeds and healthy transplants.",
      "Avoid working among wet plants.",
      "Rotate crops with non-host plants.",
      "Remove infected crop debris after harvest."
    ]
  },

  "Tomato___Early_blight": {
    name: "Early Blight",
    color: "#EA8A35",
    lightColor: "#FFF0DF",
    risk: "Moderate to high attention",
    overview:
      "Early blight is a fungal disease caused mainly by Alternaria solani. It commonly affects older tomato leaves.",
    symptoms: [
      "Brown spots with characteristic concentric rings.",
      "Yellowing around infected leaf areas.",
      "Lower leaves are often affected first.",
      "Severely affected leaves may dry and fall."
    ],
    actions: [
      "Remove severely affected lower leaves when practical.",
      "Keep foliage as dry as possible.",
      "Improve spacing and airflow around plants.",
      "Use locally approved fungicide guidance when necessary."
    ],
    prevention: [
      "Rotate tomatoes with non-solanaceous crops.",
      "Remove infected plant debris.",
      "Use mulch to reduce soil splash.",
      "Avoid excessive leaf wetness."
    ]
  },

  "Tomato___Late_blight": {
    name: "Late Blight",
    color: "#DC4545",
    lightColor: "#FEE8E7",
    risk: "Very high attention",
    overview:
      "Late blight is a destructive disease caused by Phytophthora infestans. It can spread rapidly under cool, humid and wet conditions.",
    symptoms: [
      "Irregular dark green or brown leaf lesions.",
      "Water-soaked patches that enlarge rapidly.",
      "White fungal-like growth may appear on leaf undersides in humid conditions.",
      "Dark lesions may develop on stems and fruits."
    ],
    actions: [
      "Isolate affected plants where practical.",
      "Remove infected plant material carefully.",
      "Avoid overhead irrigation and prolonged leaf wetness.",
      "Seek prompt local agricultural guidance because outbreaks can spread rapidly."
    ],
    prevention: [
      "Use healthy transplants.",
      "Monitor plants frequently during humid weather.",
      "Maintain adequate plant spacing.",
      "Remove volunteer tomato and potato plants and infected crop debris."
    ]
  },

  "Tomato___Leaf_Mold": {
    name: "Leaf Mold",
    color: "#8B5CF6",
    lightColor: "#F0EAFE",
    risk: "Moderate attention",
    overview:
      "Leaf mold is a fungal disease caused by Passalora fulva. It is especially common in humid environments and greenhouses.",
    symptoms: [
      "Pale green or yellow patches on upper leaf surfaces.",
      "Olive-green to brown velvety growth underneath leaves.",
      "Leaves may curl and dry.",
      "Severe infections can cause premature leaf drop."
    ],
    actions: [
      "Improve ventilation around plants.",
      "Remove heavily affected leaves carefully.",
      "Reduce humidity and prolonged leaf wetness.",
      "Follow locally approved management recommendations."
    ],
    prevention: [
      "Maintain good greenhouse ventilation.",
      "Avoid overcrowding plants.",
      "Use resistant varieties where available.",
      "Remove infected plant debris."
    ]
  },

  "Tomato___Septoria_leaf_spot": {
    name: "Septoria Leaf Spot",
    color: "#64748B",
    lightColor: "#E9EEF4",
    risk: "Moderate to high attention",
    overview:
      "Septoria leaf spot is a fungal disease caused by Septoria lycopersici. It generally starts on older lower leaves.",
    symptoms: [
      "Small circular spots with dark brown margins.",
      "Light gray or tan centers within spots.",
      "Tiny dark fruiting structures may appear in lesions.",
      "Leaves can yellow and fall when infection becomes severe."
    ],
    actions: [
      "Remove heavily infected lower leaves.",
      "Avoid overhead watering.",
      "Keep plants spaced to improve airflow.",
      "Remove infected debris from the growing area."
    ],
    prevention: [
      "Rotate crops with non-host plants.",
      "Use mulch to reduce soil splash.",
      "Avoid handling wet foliage.",
      "Use clean seeds and healthy transplants."
    ]
  },

  "Tomato___Spider_mites Two-spotted_spider_mite": {
    name: "Spider Mites",
    color: "#B77945",
    lightColor: "#F8EBDD",
    risk: "Moderate to high attention",
    overview:
      "Two-spotted spider mites are tiny arachnid pests, not fungal or bacterial pathogens. They feed on plant cells.",
    symptoms: [
      "Fine pale stippling on leaf surfaces.",
      "Yellow or bronze discoloration.",
      "Fine webbing on leaf undersides in heavier infestations.",
      "Leaves may dry and drop."
    ],
    actions: [
      "Inspect leaf undersides carefully.",
      "Remove heavily infested leaves where practical.",
      "Use a strong but gentle water spray to dislodge mites when appropriate.",
      "Encourage natural predators and seek locally approved pest-management guidance."
    ],
    prevention: [
      "Monitor plants regularly, especially in hot and dry weather.",
      "Avoid excessive nitrogen fertilization.",
      "Maintain suitable plant hydration.",
      "Conserve beneficial predatory insects."
    ]
  },

  "Tomato___Target_Spot": {
    name: "Target Spot",
    color: "#E56B5D",
    lightColor: "#FCEAE7",
    risk: "Moderate to high attention",
    overview:
      "Target spot is a fungal disease caused by Corynespora cassiicola. It can affect leaves, stems and fruits.",
    symptoms: [
      "Circular brown leaf lesions.",
      "Concentric rings may form a target-like pattern.",
      "Yellowing and leaf drop may occur.",
      "Dark lesions can sometimes appear on stems and fruits."
    ],
    actions: [
      "Remove severely infected leaves where practical.",
      "Improve air circulation around plants.",
      "Reduce prolonged leaf wetness.",
      "Seek local guidance on appropriate disease-management products."
    ],
    prevention: [
      "Use healthy transplants.",
      "Rotate crops where possible.",
      "Remove infected crop residues.",
      "Avoid excessive canopy moisture."
    ]
  },

  "Tomato___Tomato_Yellow_Leaf_Curl_Virus": {
    name: "Tomato Yellow Leaf Curl Virus",
    color: "#CA9A24",
    lightColor: "#FBF3D9",
    risk: "Very high attention",
    overview:
      "Tomato yellow leaf curl disease is caused by begomoviruses and is commonly transmitted by whiteflies.",
    symptoms: [
      "Upward curling of young leaves.",
      "Yellowing along leaf margins.",
      "Reduced leaf size and stunted growth.",
      "Poor flowering and reduced fruit production."
    ],
    actions: [
      "Remove severely affected plants when appropriate to reduce infection sources.",
      "Monitor and manage whitefly populations.",
      "Use physical exclusion methods such as suitable insect-proof netting.",
      "Seek local agricultural guidance for virus and vector management."
    ],
    prevention: [
      "Use resistant varieties where available.",
      "Protect young plants from whiteflies.",
      "Remove nearby weed hosts where appropriate.",
      "Monitor whitefly populations regularly."
    ]
  },

  "Tomato___Tomato_mosaic_virus": {
    name: "Tomato Mosaic Virus",
    color: "#9B6BC0",
    lightColor: "#F3EAF8",
    risk: "High attention",
    overview:
      "Tomato mosaic virus is a highly transmissible plant virus that can spread through contaminated hands, tools, seeds and plant contact.",
    symptoms: [
      "Light and dark green mosaic patterns on leaves.",
      "Leaf distortion and curling.",
      "Reduced plant growth.",
      "Uneven fruit development or discoloration."
    ],
    actions: [
      "Remove infected plants carefully when appropriate.",
      "Clean and disinfect tools using suitable methods.",
      "Wash hands after handling infected plants.",
      "Avoid handling healthy plants after infected plants without cleaning."
    ],
    prevention: [
      "Use certified virus-free seeds and transplants.",
      "Grow resistant varieties where available.",
      "Disinfect tools between plants.",
      "Control weeds that may act as virus reservoirs."
    ]
  },

  "Tomato___healthy": {
    name: "Healthy Tomato Leaf",
    color: "#26965B",
    lightColor: "#E5F5EA",
    risk: "Healthy",
    overview:
      "The AI model classified this image as a healthy tomato leaf. No target disease was identified as the top prediction.",
    symptoms: [
      "Generally green leaf appearance.",
      "No obvious disease lesions in the submitted image.",
      "Normal leaf structure and development."
    ],
    actions: [
      "Continue regular plant monitoring.",
      "Maintain balanced watering and nutrition.",
      "Inspect both sides of leaves periodically."
    ],
    prevention: [
      "Maintain good airflow.",
      "Use healthy seeds and transplants.",
      "Monitor for pests and disease symptoms.",
      "Keep the growing area clean."
    ]
  }
};

export default diseaseInfo;
