const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Member = require('./models/Member');
const connectDB = require('./config/db');

dotenv.config();

const seed = async () => {
    await connectDB();

    // Clear existing data
    await Member.deleteMany({});
    console.log('🗑️  Cleared existing members');

    // Generation 1: Grandparents
    const grandfather = await Member.create({
        name: 'Robert Johnson',
        gender: 'male',
        dateOfBirth: '1945-03-15',
        childrenIds: [],
    });

    const grandmother = await Member.create({
        name: 'Mary Johnson',
        gender: 'female',
        dateOfBirth: '1948-07-22',
        childrenIds: [],
    });

    // Generation 2: Parents
    const father = await Member.create({
        name: 'James Johnson',
        gender: 'male',
        dateOfBirth: '1970-11-08',
        fatherId: grandfather._id,
        motherId: grandmother._id,
        childrenIds: [],
    });

    const mother = await Member.create({
        name: 'Linda Smith',
        gender: 'female',
        dateOfBirth: '1972-05-19',
        childrenIds: [],
    });

    const aunt = await Member.create({
        name: 'Susan Johnson',
        gender: 'female',
        dateOfBirth: '1974-09-03',
        fatherId: grandfather._id,
        motherId: grandmother._id,
        childrenIds: [],
    });

    // Generation 3: Children
    const child1 = await Member.create({
        name: 'Emily Johnson',
        gender: 'female',
        dateOfBirth: '1998-02-14',
        fatherId: father._id,
        motherId: mother._id,
        childrenIds: [],
    });

    const child2 = await Member.create({
        name: 'Michael Johnson',
        gender: 'male',
        dateOfBirth: '2001-08-30',
        fatherId: father._id,
        motherId: mother._id,
        childrenIds: [],
    });

    const cousin = await Member.create({
        name: 'Sophie Williams',
        gender: 'female',
        dateOfBirth: '2000-12-01',
        motherId: aunt._id,
        childrenIds: [],
    });

    // Update parent childrenIds + spouse links
    grandfather.childrenIds = [father._id, aunt._id];
    grandfather.spouseId = grandmother._id;
    await grandfather.save();

    grandmother.childrenIds = [father._id, aunt._id];
    grandmother.spouseId = grandfather._id;
    await grandmother.save();

    father.childrenIds = [child1._id, child2._id];
    father.spouseId = mother._id;
    await father.save();

    mother.childrenIds = [child1._id, child2._id];
    mother.spouseId = father._id;
    await mother.save();

    aunt.childrenIds = [cousin._id];
    await aunt.save();

    console.log('✅ Seed data created successfully!');
    console.log(`   - ${await Member.countDocuments()} members total`);
    console.log('   Grandparents: Robert & Mary Johnson');
    console.log('   Parents: James Johnson & Linda Smith, Susan Johnson');
    console.log('   Children: Emily, Michael, Sophie');

    await mongoose.disconnect();
    process.exit(0);
};

seed().catch((err) => {
    console.error('❌ Seed error:', err);
    process.exit(1);
});
