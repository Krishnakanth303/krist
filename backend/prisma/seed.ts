import { PrismaClient, UserRole } from '@prisma/client';
import bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.auditLog.deleteMany({});
  await prisma.assetMovement.deleteMany({});
  await prisma.expenditure.deleteMany({});
  await prisma.assignment.deleteMany({});
  await prisma.transfer.deleteMany({});
  await prisma.purchase.deleteMany({});
  await prisma.asset.deleteMany({});
  await prisma.assetType.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.base.deleteMany({});

  // Create bases
  const baseIndia = await prisma.base.create({
    data: {
      baseName: 'Headquarters - New Delhi',
      location: 'New Delhi, India',
      isActive: true,
    },
  });

  const baseBangalore = await prisma.base.create({
    data: {
      baseName: 'Southern Command - Bangalore',
      location: 'Bangalore, India',
      isActive: true,
    },
  });

  const baseMumbai = await prisma.base.create({
    data: {
      baseName: 'Western Command - Mumbai',
      location: 'Mumbai, India',
      isActive: true,
    },
  });

  // Create users
  const adminUser = await prisma.user.create({
    data: {
      username: 'admin_user',
      email: 'admin@military.gov',
      passwordHash: await bcryptjs.hash('Admin@123456', 12),
      role: UserRole.ADMIN,
      isActive: true,
    },
  });

  const commanderDelhi = await prisma.user.create({
    data: {
      username: 'commander_delhi',
      email: 'commander.delhi@military.gov',
      passwordHash: await bcryptjs.hash('Commander@123456', 12),
      role: UserRole.BASE_COMMANDER,
      baseId: baseIndia.id,
      isActive: true,
    },
  });

  const commanderBangalore = await prisma.user.create({
    data: {
      username: 'commander_bangalore',
      email: 'commander.bangalore@military.gov',
      passwordHash: await bcryptjs.hash('Commander@123456', 12),
      role: UserRole.BASE_COMMANDER,
      baseId: baseBangalore.id,
      isActive: true,
    },
  });

  const logisticsOfficer = await prisma.user.create({
    data: {
      username: 'logistics_officer',
      email: 'logistics@military.gov',
      passwordHash: await bcryptjs.hash('Logistics@123456', 12),
      role: UserRole.LOGISTICS_OFFICER,
      baseId: baseIndia.id,
      isActive: true,
    },
  });

  // Update base commanders
  await prisma.base.update({
    where: { id: baseIndia.id },
    data: { commanderId: commanderDelhi.id },
  });

  await prisma.base.update({
    where: { id: baseBangalore.id },
    data: { commanderId: commanderBangalore.id },
  });

  // Create asset types
  const vehicleType = await prisma.assetType.create({
    data: {
      typeName: 'Vehicles',
      category: 'TRANSPORT',
      description: 'Military vehicles including trucks, jeeps, etc.',
    },
  });

  const weaponType = await prisma.assetType.create({
    data: {
      typeName: 'Weapons',
      category: 'ARMAMENT',
      description: 'Military weapons and firearms',
    },
  });

  const ammunitionType = await prisma.assetType.create({
    data: {
      typeName: 'Ammunition',
      category: 'CONSUMABLE',
      description: 'Ammunition and explosives',
    },
  });

  const equipmentType = await prisma.assetType.create({
    data: {
      typeName: 'Equipment',
      category: 'GENERAL',
      description: 'General military equipment and supplies',
    },
  });

  // Create assets
  const asset1 = await prisma.asset.create({
    data: {
      assetCode: 'VEH-001',
      assetName: 'Military Truck - Tata',
      assetTypeId: vehicleType.id,
      serialNumber: 'TT-VEH-2024-001',
      description: '4-ton military truck',
      baseId: baseIndia.id,
      status: 'ACTIVE',
      currentQuantity: 5,
    },
  });

  const asset2 = await prisma.asset.create({
    data: {
      assetCode: 'WPN-001',
      assetName: 'Rifle - 7.62mm',
      assetTypeId: weaponType.id,
      serialNumber: 'RFL-2024-001',
      description: 'Standard issue rifle',
      baseId: baseBangalore.id,
      status: 'ACTIVE',
      currentQuantity: 50,
    },
  });

  const asset3 = await prisma.asset.create({
    data: {
      assetCode: 'AMM-001',
      assetName: '7.62mm Ammunition',
      assetTypeId: ammunitionType.id,
      serialNumber: 'AMM-2024-001',
      description: 'Standard rifle ammunition',
      baseId: baseIndia.id,
      status: 'ACTIVE',
      currentQuantity: 1000,
    },
  });

  // Create sample purchase
  await prisma.purchase.create({
    data: {
      assetId: asset1.id,
      baseId: baseIndia.id,
      quantity: 5,
      costPerUnit: 500000,
      totalCost: 2500000,
      purchaseDate: new Date('2024-01-15'),
      invoiceNumber: 'INV-2024-001',
      vendor: 'Tata Motors',
      notes: 'Initial purchase of military trucks',
      createdById: adminUser.id,
    },
  });

  // Create sample transfer
  await prisma.transfer.create({
    data: {
      assetId: asset2.id,
      fromBaseId: baseBangalore.id,
      toBaseId: baseIndia.id,
      quantity: 10,
      transferDate: new Date('2024-02-01'),
      status: 'COMPLETED',
      completedDate: new Date('2024-02-05'),
      notes: 'Transfer of rifles from Bangalore to Delhi',
      createdById: logisticsOfficer.id,
    },
  });

  // Create sample assignment
  await prisma.assignment.create({
    data: {
      assetId: asset1.id,
      personnelId: 'PERSONNEL-001',
      personnelName: 'Major Rajesh Kumar',
      personnelRank: 'Major',
      assignmentDate: new Date('2024-01-20'),
      status: 'ACTIVE',
      notes: 'Assigned for transport operations',
      createdById: commanderDelhi.id,
    },
  });

  // Create sample expenditure
  await prisma.expenditure.create({
    data: {
      assetId: asset3.id,
      baseId: baseIndia.id,
      quantityExpended: 100,
      reason: 'Used in training exercise',
      expenditureDate: new Date('2024-02-10'),
      createdById: commanderDelhi.id,
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log('\n📝 Test Credentials:');
  console.log('Admin - Username: admin_user, Password: Admin@123456');
  console.log('Base Commander - Username: commander_delhi, Password: Commander@123456');
  console.log('Logistics Officer - Username: logistics_officer, Password: Logistics@123456');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
