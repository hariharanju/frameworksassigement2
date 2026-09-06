const Medicine = require('../models/Medicine');

// Mock data list for seeding when empty
const mockMedicines = [
  {
    name: 'Paracetamol 500mg',
    genericName: 'Paracetamol',
    brand: 'Crocin',
    category: 'Pain Relief',
    description: ' Crocin Pain Relief is a combination medicine containing paracetamol and caffeine, which helps in relieving severe pain and headaches.',
    price: 35,
    discountPrice: 30,
    stock: 100,
    manufacturer: 'GlaxoSmithKline',
    dosage: '1-2 tablets up to 4 times daily as needed',
    packSize: '15 Tablets',
    prescriptionRequired: false,
    rating: { rate: 4.5, count: 120 },
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600&auto=format&fit=crop'
  },
  {
    name: 'Amoxicillin 500mg',
    genericName: 'Amoxicillin',
    brand: 'Mox 500',
    category: 'Antibiotics',
    description: 'Amoxicillin is a penicillin antibiotic that fights bacteria. It is used to treat many different types of infection caused by bacteria.',
    price: 120,
    discountPrice: 105,
    stock: 45,
    manufacturer: 'Sun Pharma',
    dosage: 'One capsule every 8 hours or as directed by doctor',
    packSize: '10 Capsules',
    prescriptionRequired: true,
    rating: { rate: 4.2, count: 80 },
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600&auto=format&fit=crop'
  },
  {
    name: 'Atorvastatin 10mg',
    genericName: 'Atorvastatin',
    brand: 'Lipitor',
    category: 'Heart Health',
    description: 'Lipitor is used along with a proper diet to help lower "bad" cholesterol and fats and raise "good" cholesterol in the blood.',
    price: 180,
    discountPrice: 165,
    stock: 60,
    manufacturer: 'Pfizer',
    dosage: '1 tablet daily at night or as directed by physician',
    packSize: '14 Tablets',
    prescriptionRequired: true,
    rating: { rate: 4.7, count: 95 },
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600&auto=format&fit=crop'
  },
  {
    name: 'Cetirizine 10mg',
    genericName: 'Cetirizine Hydrochloride',
    brand: 'Okacet',
    category: 'Allergy Relief',
    description: 'Okacet is an antihistamine that reduces the effects of natural chemical histamine in the body. Histamine can produce symptoms of sneezing, itching, watery eyes, and runny nose.',
    price: 40,
    discountPrice: 35,
    stock: 150,
    manufacturer: 'Cipla',
    dosage: '1 tablet once daily, preferably at bedtime',
    packSize: '10 Tablets',
    prescriptionRequired: false,
    rating: { rate: 4.4, count: 140 },
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600&auto=format&fit=crop'
  },
  {
    name: 'Metformin 500mg',
    genericName: 'Metformin Hydrochloride',
    brand: 'Glycomet 500',
    category: 'Diabetes',
    description: 'Glycomet 500 Tablet is a medicine used to treat Type 2 diabetes mellitus. It helps control blood sugar levels and thereby prevents serious complications of diabetes.',
    price: 55,
    discountPrice: 48,
    stock: 80,
    manufacturer: 'USV Ltd',
    dosage: '1 tablet twice daily with breakfast and dinner',
    packSize: '15 Tablets',
    prescriptionRequired: true,
    rating: { rate: 4.6, count: 110 },
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600&auto=format&fit=crop'
  },
  {
    name: 'Ibuprofen 400mg',
    genericName: 'Ibuprofen',
    brand: 'Brufen 400',
    category: 'Pain Relief',
    description: 'Brufen 400 Tablet helps relieve pain and inflammation in conditions like rheumatoid arthritis, osteoarthritis, and acute muscle pain.',
    price: 30,
    discountPrice: 25,
    stock: 120,
    manufacturer: 'Abbott',
    dosage: '1 tablet after meals as needed, max 3 times daily',
    packSize: '15 Tablets',
    prescriptionRequired: false,
    rating: { rate: 4.3, count: 75 },
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600&auto=format&fit=crop'
  },
  {
    name: 'Omeprazole 20mg',
    genericName: 'Omeprazole',
    brand: 'Omez 20',
    category: 'Digestion',
    description: 'Omez 20 Capsule is a medicine that reduces the amount of acid produced in your stomach. It is used for treating acid-related diseases of the stomach and intestine.',
    price: 70,
    discountPrice: 60,
    stock: 90,
    manufacturer: "Dr. Reddy's",
    dosage: '1 capsule daily in the morning, 30 mins before food',
    packSize: '15 Capsules',
    prescriptionRequired: false,
    rating: { rate: 4.5, count: 102 },
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600&auto=format&fit=crop'
  },
  {
    name: 'Azithromycin 500mg',
    genericName: 'Azithromycin',
    brand: 'Azee 500',
    category: 'Antibiotics',
    description: 'Azee 500 Tablet is an antibiotic used to treat various types of bacterial infections of the respiratory tract, ear, nose, throat, lungs, skin, and eye.',
    price: 110,
    discountPrice: 95,
    stock: 50,
    manufacturer: 'Cipla',
    dosage: '1 tablet daily for 3 days or as directed by doctor',
    packSize: '3 Tablets',
    prescriptionRequired: true,
    rating: { rate: 4.1, count: 64 },
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600&auto=format&fit=crop'
  }
];

// Helper to seed if database is empty
const seedIfEmpty = async () => {
  const count = await Medicine.countDocuments();
  if (count === 0) {
    console.log('Seeding mock medicines into database...');
    await Medicine.insertMany(mockMedicines);
  }
};

// @desc    Get all medicines (with search & filters)
// @route   GET /api/medicines
// @access  Public
const getMedicines = async (req, res) => {
  try {
    await seedIfEmpty();

    const { search, category, prescriptionRequired, minPrice, maxPrice } = req.query;
    let query = {};

    // Apply search filter (checks name, genericName, brand)
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { genericName: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } }
      ];
    }

    // Apply category filter
    if (category && category !== 'All') {
      query.category = category;
    }

    // Apply prescriptionRequired filter
    if (prescriptionRequired !== undefined && prescriptionRequired !== '') {
      query.prescriptionRequired = prescriptionRequired === 'true';
    }

    // Price range filters
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const medicines = await Medicine.find(query);
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get a single medicine by ID
// @route   GET /api/medicines/:id
// @access  Public
const getMedicineById = async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);

    if (medicine) {
      res.json(medicine);
    } else {
      res.status(404).json({ message: 'Medicine not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a medicine (Admin)
// @route   POST /api/medicines
// @access  Private/Admin
const createMedicine = async (req, res) => {
  try {
    const {
      name,
      genericName,
      brand,
      category,
      description,
      price,
      discountPrice,
      stock,
      image,
      manufacturer,
      dosage,
      packSize,
      prescriptionRequired,
      expiryDate,
    } = req.body;

    const medicine = new Medicine({
      name,
      genericName,
      brand,
      category,
      description,
      price,
      discountPrice: discountPrice || price,
      stock: stock || 0,
      image: image || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600&auto=format&fit=crop',
      manufacturer,
      dosage,
      packSize,
      prescriptionRequired: prescriptionRequired || false,
      expiryDate,
      rating: { rate: 0, count: 0 },
    });

    const createdMedicine = await medicine.save();
    res.status(201).json(createdMedicine);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a medicine (Admin)
// @route   PUT /api/medicines/:id
// @access  Private/Admin
const updateMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);

    if (medicine) {
      medicine.name = req.body.name || medicine.name;
      medicine.genericName = req.body.genericName || medicine.genericName;
      medicine.brand = req.body.brand || medicine.brand;
      medicine.category = req.body.category || medicine.category;
      medicine.description = req.body.description || medicine.description;
      medicine.price = req.body.price !== undefined ? req.body.price : medicine.price;
      medicine.discountPrice = req.body.discountPrice !== undefined ? req.body.discountPrice : medicine.discountPrice;
      medicine.stock = req.body.stock !== undefined ? req.body.stock : medicine.stock;
      medicine.image = req.body.image || medicine.image;
      medicine.manufacturer = req.body.manufacturer || medicine.manufacturer;
      medicine.dosage = req.body.dosage || medicine.dosage;
      medicine.packSize = req.body.packSize || medicine.packSize;
      medicine.prescriptionRequired = req.body.prescriptionRequired !== undefined ? req.body.prescriptionRequired : medicine.prescriptionRequired;
      medicine.expiryDate = req.body.expiryDate || medicine.expiryDate;

      const updatedMedicine = await medicine.save();
      res.json(updatedMedicine);
    } else {
      res.status(404).json({ message: 'Medicine not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a medicine (Admin)
// @route   DELETE /api/medicines/:id
// @access  Private/Admin
const deleteMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);

    if (medicine) {
      await medicine.deleteOne();
      res.json({ message: 'Medicine removed successfully' });
    } else {
      res.status(404).json({ message: 'Medicine not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMedicines,
  getMedicineById,
  createMedicine,
  updateMedicine,
  deleteMedicine,
};
