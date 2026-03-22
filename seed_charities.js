const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function run() {
  const { data, error } = await supabase.from('charities').select('*');
  console.log("Existing Charities:", data, error);
  
  if (!data || data.length < 7) {
    const mockCharities = [
      { name: 'Global Education Trust', category: 'Education', description: 'Providing elite coaching to underserved youth communities worldwide.', goal_amount: 50000, featured: true },
      { name: 'Ocean Conservation Base', category: 'Environment', description: 'Protecting marine life and restoring compromised coastal ecosystems.', goal_amount: 40000, featured: true },
      { name: 'Veterans Sporting Foundation', category: 'Community', description: 'Rehabilitating veterans through structured sports and golf therapy programs.', goal_amount: 20000 },
      { name: 'Youth Golf Initiative', category: 'Sports', description: 'Providing equipment and access to premium courses for young aspiring athletes.', goal_amount: 35000 },
      { name: 'Clean Oceans Trust', category: 'Environment', description: 'Funding advanced sea-bin technology deployments across major coastal municipalities.', goal_amount: 60000 },
      { name: 'Swing For A Cure', category: 'Health', description: 'Directing all philanthropic funding towards pediatric cancer research and hospital golf clinics.', goal_amount: 100000, featured: true },
      { name: 'Junior Golf Development Program', category: 'Education', description: 'Offering structured developmental programs and mentorship for underprivileged youth.', goal_amount: 25000 }
    ];

    // Delete existing
    const { error: delError } = await supabase.from('charities').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    console.log("Delete error:", delError);
    
    // now we insert
    const { data: insertData, error: insertError } = await supabase.from('charities').insert(mockCharities).select();
    console.log("Inserted Charities:", insertData?.length, "records. Error:", insertError);
  } else {
    console.log("Charities already seeded:", data.length);
  }
}
run();
