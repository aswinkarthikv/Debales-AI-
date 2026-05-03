import dbConnect from '@/lib/db';
import { Project, ProductInstance, User, DashboardConfig, Conversation, Message } from '@/models';
import { SEED_PROJECT_ID, SEED_USER_ID } from '@/lib/demo-ids';

export async function runSeed(options: { clear?: boolean } = {}) {
  const { clear = false } = options;
  await dbConnect();

  if (clear) {
    await Promise.all([
      Message.deleteMany({}),
      Conversation.deleteMany({}),
      DashboardConfig.deleteMany({}),
      User.deleteMany({}),
      ProductInstance.deleteMany({}),
      Project.deleteMany({}),
    ]);
  }

  const existing = await Project.findById(SEED_PROJECT_ID);
  if (existing && !clear) {
    return {
      message: 'Database already seeded (project exists). Use clear seed API or POST /api/seed with drop.',
      projectId: existing._id.toString(),
    };
  }

  const project = await Project.create({
    _id: SEED_PROJECT_ID,
    name: 'Acme Corp',
    slug: 'acme-corp',
  });

  await User.create({
    _id: SEED_USER_ID,
    name: 'Admin User',
    email: 'admin@acme.com',
    role: 'admin',
    projectId: project._id,
  });

  const productInstance = await ProductInstance.create({
    name: 'AI Sales Assistant',
    projectId: project._id,
    productType: 'sales-assistant',
    integrations: ['shopify', 'crm'],
  });

  await DashboardConfig.create({
    projectId: project._id,
    layout: [
      {
        section: 'Overview',
        widgets: [
          {
            id: 'w1',
            type: 'stat_card',
            title: 'Total Conversations',
            config: { value: 142, icon: 'message' },
          },
          {
            id: 'w2',
            type: 'stat_card',
            title: 'Active Integrations',
            config: { value: 2, icon: 'plugin' },
          },
        ],
      },
      {
        section: 'Recent Activity',
        widgets: [
          {
            id: 'w3',
            type: 'activity_list',
            title: 'Latest Chats',
            config: { limit: 5 },
          },
        ],
      },
    ],
  });

  return {
    message: 'Database seeded successfully',
    projectId: project._id.toString(),
    productInstanceId: productInstance._id.toString(),
    slug: project.slug,
  };
}

/** Idempotent: only seeds when there are no projects (safe for first `npm run dev`). */
export async function ensureSeededIfEmpty() {
  await dbConnect();
  const count = await Project.countDocuments();
  if (count > 0) return false;
  await runSeed({ clear: false });
  return true;
}
