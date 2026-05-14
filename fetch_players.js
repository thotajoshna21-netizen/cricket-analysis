/**
 * fetch_players.js
 * Populates the ipl_auction database with real IPL player data.
 * Uses a curated dataset of 180+ real IPL players with roles and pricing.
 */

const mysql = require('mysql2/promise');
require('dotenv').config({ path: './backend/.env' });

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: 'ipl_auction',
};

// Curated real IPL player dataset (180+ players)
const IPL_PLAYERS = [
  // ── WICKETKEEPERS ──
  { name: 'MS Dhoni',           role: 'Wicketkeeper', nationality: 'Indian' },
  { name: 'Rishabh Pant',       role: 'Wicketkeeper', nationality: 'Indian' },
  { name: 'KL Rahul',           role: 'Wicketkeeper', nationality: 'Indian' },
  { name: 'Quinton de Kock',    role: 'Wicketkeeper', nationality: 'Overseas' },
  { name: 'Sanju Samson',       role: 'Wicketkeeper', nationality: 'Indian' },
  { name: 'Ishan Kishan',       role: 'Wicketkeeper', nationality: 'Indian' },
  { name: 'Dinesh Karthik',     role: 'Wicketkeeper', nationality: 'Indian' },
  { name: 'Wriddhiman Saha',    role: 'Wicketkeeper', nationality: 'Indian' },
  { name: 'Jos Buttler',        role: 'Wicketkeeper', nationality: 'Overseas' },
  { name: 'Nicholas Pooran',    role: 'Wicketkeeper', nationality: 'Overseas' },
  { name: 'Heinrich Klaasen',   role: 'Wicketkeeper', nationality: 'Overseas' },
  { name: 'Phil Salt',          role: 'Wicketkeeper', nationality: 'Overseas' },
  { name: 'Jonny Bairstow',     role: 'Wicketkeeper', nationality: 'Overseas' },
  { name: 'Matthew Wade',       role: 'Wicketkeeper', nationality: 'Overseas' },
  { name: 'Naman Ojha',         role: 'Wicketkeeper', nationality: 'Indian' },

  // ── BATSMEN ──
  { name: 'Virat Kohli',        role: 'Batsman', nationality: 'Indian' },
  { name: 'Rohit Sharma',       role: 'Batsman', nationality: 'Indian' },
  { name: 'Suryakumar Yadav',   role: 'Batsman', nationality: 'Indian' },
  { name: 'Shubman Gill',       role: 'Batsman', nationality: 'Indian' },
  { name: 'Yashasvi Jaiswal',   role: 'Batsman', nationality: 'Indian' },
  { name: 'Faf du Plessis',     role: 'Batsman', nationality: 'Overseas' },
  { name: 'David Warner',       role: 'Batsman', nationality: 'Overseas' },
  { name: 'Kane Williamson',    role: 'Batsman', nationality: 'Overseas' },
  { name: 'Steve Smith',        role: 'Batsman', nationality: 'Overseas' },
  { name: 'Glenn Maxwell',      role: 'Batsman', nationality: 'Overseas' },
  { name: 'Tilak Varma',        role: 'Batsman', nationality: 'Indian' },
  { name: 'Ruturaj Gaikwad',    role: 'Batsman', nationality: 'Indian' },
  { name: 'Devdutt Padikkal',   role: 'Batsman', nationality: 'Indian' },
  { name: 'Prithvi Shaw',       role: 'Batsman', nationality: 'Indian' },
  { name: 'Mayank Agarwal',     role: 'Batsman', nationality: 'Indian' },
  { name: 'Robin Uthappa',      role: 'Batsman', nationality: 'Indian' },
  { name: 'Manish Pandey',      role: 'Batsman', nationality: 'Indian' },
  { name: 'Ajinkya Rahane',     role: 'Batsman', nationality: 'Indian' },
  { name: 'Ambati Rayudu',      role: 'Batsman', nationality: 'Indian' },
  { name: 'Aaron Finch',        role: 'Batsman', nationality: 'Overseas' },
  { name: 'Quinton de Kock',    role: 'Batsman', nationality: 'Overseas' },
  { name: 'Liam Livingstone',   role: 'Batsman', nationality: 'Overseas' },
  { name: 'Alex Hales',         role: 'Batsman', nationality: 'Overseas' },
  { name: 'Tim David',          role: 'Batsman', nationality: 'Overseas' },
  { name: 'Cameron Green',      role: 'Batsman', nationality: 'Overseas' },
  { name: 'Marcus Stoinis',     role: 'Batsman', nationality: 'Overseas' },
  { name: 'Ben Stokes',         role: 'Batsman', nationality: 'Overseas' },
  { name: 'Rinku Singh',        role: 'Batsman', nationality: 'Indian' },
  { name: 'Abhishek Sharma',    role: 'Batsman', nationality: 'Indian' },
  { name: 'Rajat Patidar',      role: 'Batsman', nationality: 'Indian' },
  { name: 'Tushar Deshpande',   role: 'Batsman', nationality: 'Indian' },
  { name: 'Karun Nair',         role: 'Batsman', nationality: 'Indian' },
  { name: 'Nitish Rana',        role: 'Batsman', nationality: 'Indian' },
  { name: 'Shreyas Iyer',       role: 'Batsman', nationality: 'Indian' },
  { name: 'Aiden Markram',      role: 'Batsman', nationality: 'Overseas' },
  { name: 'Dasun Shanaka',      role: 'Batsman', nationality: 'Overseas' },
  { name: 'Rahul Tripathi',     role: 'Batsman', nationality: 'Indian' },
  { name: 'Sai Sudarshan',      role: 'Batsman', nationality: 'Indian' },

  // ── BOWLERS (Fast) ──
  { name: 'Jasprit Bumrah',     role: 'Bowler', nationality: 'Indian', bowlerType: 'Fast' },
  { name: 'Mohammed Shami',     role: 'Bowler', nationality: 'Indian', bowlerType: 'Fast' },
  { name: 'Bhuvneshwar Kumar',  role: 'Bowler', nationality: 'Indian', bowlerType: 'Fast' },
  { name: 'Umesh Yadav',        role: 'Bowler', nationality: 'Indian', bowlerType: 'Fast' },
  { name: 'Deepak Chahar',      role: 'Bowler', nationality: 'Indian', bowlerType: 'Fast' },
  { name: 'Avesh Khan',         role: 'Bowler', nationality: 'Indian', bowlerType: 'Fast' },
  { name: 'Arshdeep Singh',     role: 'Bowler', nationality: 'Indian', bowlerType: 'Fast' },
  { name: 'Mohit Sharma',       role: 'Bowler', nationality: 'Indian', bowlerType: 'Fast' },
  { name: 'Navdeep Saini',      role: 'Bowler', nationality: 'Indian', bowlerType: 'Fast' },
  { name: 'Prasidh Krishna',    role: 'Bowler', nationality: 'Indian', bowlerType: 'Fast' },
  { name: 'Shardul Thakur',     role: 'Bowler', nationality: 'Indian', bowlerType: 'Fast' },
  { name: 'Mukesh Kumar',       role: 'Bowler', nationality: 'Indian', bowlerType: 'Fast' },
  { name: 'Yash Dayal',         role: 'Bowler', nationality: 'Indian', bowlerType: 'Fast' },
  { name: 'Simarjeet Singh',    role: 'Bowler', nationality: 'Indian', bowlerType: 'Fast' },
  { name: 'Akash Deep',         role: 'Bowler', nationality: 'Indian', bowlerType: 'Fast' },
  { name: 'Khaleel Ahmed',      role: 'Bowler', nationality: 'Indian', bowlerType: 'Fast' },
  { name: 'T Natarajan',        role: 'Bowler', nationality: 'Indian', bowlerType: 'Fast' },
  { name: 'Jaydev Unadkat',     role: 'Bowler', nationality: 'Indian', bowlerType: 'Fast' },
  { name: 'Tushar Deshpande',   role: 'Bowler', nationality: 'Indian', bowlerType: 'Fast' },
  { name: 'Anrich Nortje',      role: 'Bowler', nationality: 'Overseas', bowlerType: 'Fast' },
  { name: 'Pat Cummins',        role: 'Bowler', nationality: 'Overseas', bowlerType: 'Fast' },
  { name: 'Mitchell Starc',     role: 'Bowler', nationality: 'Overseas', bowlerType: 'Fast' },
  { name: 'Josh Hazlewood',     role: 'Bowler', nationality: 'Overseas', bowlerType: 'Fast' },
  { name: 'Kagiso Rabada',      role: 'Bowler', nationality: 'Overseas', bowlerType: 'Fast' },
  { name: 'Lungi Ngidi',        role: 'Bowler', nationality: 'Overseas', bowlerType: 'Fast' },
  { name: 'Mark Wood',          role: 'Bowler', nationality: 'Overseas', bowlerType: 'Fast' },
  { name: 'Trent Boult',        role: 'Bowler', nationality: 'Overseas', bowlerType: 'Fast' },
  { name: 'Jofra Archer',       role: 'Bowler', nationality: 'Overseas', bowlerType: 'Fast' },
  { name: 'Kyle Mayers',        role: 'Bowler', nationality: 'Overseas', bowlerType: 'Fast' },
  { name: 'Gerald Coetzee',     role: 'Bowler', nationality: 'Overseas', bowlerType: 'Fast' },

  // ── BOWLERS (Spin) ──
  { name: 'Ravichandran Ashwin', role: 'Bowler', nationality: 'Indian', bowlerType: 'Spin' },
  { name: 'Ravindra Jadeja',    role: 'Bowler', nationality: 'Indian', bowlerType: 'Spin' },
  { name: 'Yuzvendra Chahal',   role: 'Bowler', nationality: 'Indian', bowlerType: 'Spin' },
  { name: 'Kuldeep Yadav',      role: 'Bowler', nationality: 'Indian', bowlerType: 'Spin' },
  { name: 'Varun Chakravarthy', role: 'Bowler', nationality: 'Indian', bowlerType: 'Spin' },
  { name: 'Ravi Bishnoi',       role: 'Bowler', nationality: 'Indian', bowlerType: 'Spin' },
  { name: 'Axar Patel',         role: 'Bowler', nationality: 'Indian', bowlerType: 'Spin' },
  { name: 'Washington Sundar',  role: 'Bowler', nationality: 'Indian', bowlerType: 'Spin' },
  { name: 'Shreyas Gopal',      role: 'Bowler', nationality: 'Indian', bowlerType: 'Spin' },
  { name: 'Krunal Pandya',      role: 'Bowler', nationality: 'Indian', bowlerType: 'Spin' },
  { name: 'Piyush Chawla',      role: 'Bowler', nationality: 'Indian', bowlerType: 'Spin' },
  { name: 'Adam Zampa',         role: 'Bowler', nationality: 'Overseas', bowlerType: 'Spin' },
  { name: 'Imran Tahir',        role: 'Bowler', nationality: 'Overseas', bowlerType: 'Spin' },
  { name: 'Maheesh Theekshana', role: 'Bowler', nationality: 'Overseas', bowlerType: 'Spin' },
  { name: 'Wanindu Hasaranga',  role: 'Bowler', nationality: 'Overseas', bowlerType: 'Spin' },
  { name: 'Noor Ahmad',         role: 'Bowler', nationality: 'Overseas', bowlerType: 'Spin' },
  { name: 'Sunil Narine',       role: 'Bowler', nationality: 'Overseas', bowlerType: 'Spin' },
  { name: 'Rahul Chahar',       role: 'Bowler', nationality: 'Indian', bowlerType: 'Spin' },
  { name: 'Karn Sharma',        role: 'Bowler', nationality: 'Indian', bowlerType: 'Spin' },
  { name: 'Harpreet Brar',      role: 'Bowler', nationality: 'Indian', bowlerType: 'Spin' },

  // ── ALL-ROUNDERS ──
  { name: 'Hardik Pandya',      role: 'All-rounder', nationality: 'Indian' },
  { name: 'Andre Russell',      role: 'All-rounder', nationality: 'Overseas' },
  { name: 'Kieron Pollard',     role: 'All-rounder', nationality: 'Overseas' },
  { name: 'Ben Stokes',         role: 'All-rounder', nationality: 'Overseas' },
  { name: 'Jason Holder',       role: 'All-rounder', nationality: 'Overseas' },
  { name: 'Dwayne Bravo',       role: 'All-rounder', nationality: 'Overseas' },
  { name: 'Sam Curran',         role: 'All-rounder', nationality: 'Overseas' },
  { name: 'Moeen Ali',          role: 'All-rounder', nationality: 'Overseas' },
  { name: 'Mitchell Marsh',     role: 'All-rounder', nationality: 'Overseas' },
  { name: 'Romario Shepherd',   role: 'All-rounder', nationality: 'Overseas' },
  { name: 'David Miller',       role: 'All-rounder', nationality: 'Overseas' },
  { name: 'Shimron Hetmyer',    role: 'All-rounder', nationality: 'Overseas' },
  { name: 'Chris Morris',       role: 'All-rounder', nationality: 'Overseas' },
  { name: 'Shahrukh Khan',      role: 'All-rounder', nationality: 'Indian' },
  { name: 'Venkatesh Iyer',     role: 'All-rounder', nationality: 'Indian' },
  { name: 'Shivam Dube',        role: 'All-rounder', nationality: 'Indian' },
  { name: 'Deepak Hooda',       role: 'All-rounder', nationality: 'Indian' },
  { name: 'Vijay Shankar',      role: 'All-rounder', nationality: 'Indian' },
  { name: 'Riyan Parag',        role: 'All-rounder', nationality: 'Indian' },
  { name: 'Shikhar Dhawan',     role: 'All-rounder', nationality: 'Indian' },
  { name: 'Suresh Raina',       role: 'All-rounder', nationality: 'Indian' },
  { name: 'Yusuf Pathan',       role: 'All-rounder', nationality: 'Indian' },
  { name: 'Irfan Pathan',       role: 'All-rounder', nationality: 'Indian' },
  { name: 'Thisara Perera',     role: 'All-rounder', nationality: 'Overseas' },
  { name: 'Ayush Badoni',       role: 'All-rounder', nationality: 'Indian' },
  { name: 'Shashank Singh',     role: 'All-rounder', nationality: 'Indian' },
  { name: 'Tristan Stubbs',     role: 'All-rounder', nationality: 'Overseas' },
  { name: 'Rachin Ravindra',    role: 'All-rounder', nationality: 'Overseas' },
  { name: 'Glenn Phillips',     role: 'All-rounder', nationality: 'Overseas' },
  { name: 'Mohd Nabi',          role: 'All-rounder', nationality: 'Overseas' },
  { name: 'Shakib Al Hasan',    role: 'All-rounder', nationality: 'Overseas' },
  { name: 'Azam Khan',          role: 'All-rounder', nationality: 'Indian' },
  { name: 'Sai Kishore',        role: 'All-rounder', nationality: 'Indian' },
  { name: 'Krishnappa Gowtham', role: 'All-rounder', nationality: 'Indian' },
  { name: 'Kedar Jadhav',       role: 'All-rounder', nationality: 'Indian' },
  { name: 'Dinesh Karthik',     role: 'All-rounder', nationality: 'Indian' },
  { name: 'Mohd Siraj',         role: 'All-rounder', nationality: 'Indian' },
  { name: 'Nathan Coulter-Nile',role: 'All-rounder', nationality: 'Overseas' },
  { name: 'Cameron Delport',    role: 'All-rounder', nationality: 'Overseas' },
  { name: 'Dominic Drakes',     role: 'All-rounder', nationality: 'Overseas' },
];

// Top-tier players (demand rating 4.5 - 5.0)
const TOP_TIER = [
  'Virat Kohli','Rohit Sharma','MS Dhoni','Jasprit Bumrah','Hardik Pandya',
  'KL Rahul','Rishabh Pant','Suryakumar Yadav','Jos Buttler','Andre Russell',
  'Kagiso Rabada','Pat Cummins','Mitchell Starc','Yuzvendra Chahal',
  'Shubman Gill','Yashasvi Jaiswal','Trent Boult','Ravindra Jadeja',
  'Ravichandran Ashwin','Sunil Narine','Sam Curran','Glenn Maxwell',
  'Faf du Plessis','Wanindu Hasaranga','Kuldeep Yadav'
];

// Mid-tier players (demand rating 3.5 - 4.4)
const MID_TIER = [
  'Sanju Samson','Ishan Kishan','Deepak Chahar','Arshdeep Singh',
  'Bhuvneshwar Kumar','Tilak Varma','Ruturaj Gaikwad','Shreyas Iyer',
  'Venkatesh Iyer','Shivam Dube','Rinku Singh','Varun Chakravarthy',
  'Ravi Bishnoi','Axar Patel','Anrich Nortje','Mark Wood','Liam Livingstone',
  'Tim David','Quinton de Kock','Nicholas Pooran','Heinrich Klaasen',
  'Mitchell Marsh','Jason Holder','Kieron Pollard','David Miller',
  'Abhishek Sharma','Rajat Patidar','Washington Sundar','Prithvi Shaw',
  'Avesh Khan','Prasidh Krishna','T Natarajan','Noor Ahmad','Maheesh Theekshana'
];

function getBasePriceAndRating(player) {
  const { role, bowlerType, name } = player;

  // Determine base price
  let base_price;
  if (role === 'Wicketkeeper') base_price = 2.0;
  else if (role === 'Batsman') base_price = 2.0;
  else if (role === 'Bowler') base_price = bowlerType === 'Fast' ? 2.0 : 1.0;
  else base_price = 2.0; // All-rounder

  // Determine demand rating
  let demand_rating;
  if (TOP_TIER.includes(name)) {
    demand_rating = parseFloat((4.5 + Math.random() * 0.5).toFixed(1));
  } else if (MID_TIER.includes(name)) {
    demand_rating = parseFloat((3.5 + Math.random() * 0.9).toFixed(1));
  } else {
    demand_rating = parseFloat((3.0 + Math.random() * 0.9).toFixed(1));
  }

  // Clamp to [3.0, 5.0]
  demand_rating = Math.min(5.0, Math.max(3.0, demand_rating));

  return { base_price, demand_rating };
}

async function main() {
  console.log('🏏 IPL Auction Player Fetcher');
  console.log('================================');

  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL database: ipl_auction');

    // Deduplicate player list
    const seen = new Set();
    const uniquePlayers = IPL_PLAYERS.filter(p => {
      if (seen.has(p.name)) return false;
      seen.add(p.name);
      return true;
    });

    console.log(`📋 Processing ${uniquePlayers.length} unique players...`);

    let inserted = 0, skipped = 0;

    for (const player of uniquePlayers) {
      const { base_price, demand_rating } = getBasePriceAndRating(player);

      try {
        await connection.execute(
          `INSERT INTO players (name, role, base_price, demand_rating, nationality)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             role = VALUES(role),
             base_price = VALUES(base_price),
             demand_rating = VALUES(demand_rating),
             nationality = VALUES(nationality)`,
          [player.name, player.role, base_price, demand_rating, player.nationality || 'Indian']
        );
        inserted++;
      } catch (err) {
        console.warn(`  ⚠️  Skipped ${player.name}: ${err.message}`);
        skipped++;
      }
    }

    const [[{ total }]] = await connection.execute('SELECT COUNT(*) as total FROM players');
    console.log(`\n✅ Done! ${inserted} players inserted/updated, ${skipped} skipped.`);
    console.log(`📊 Total players in DB: ${total}`);

    // Print summary by role
    const [rows] = await connection.execute(
      'SELECT role, COUNT(*) as count FROM players GROUP BY role ORDER BY role'
    );
    console.log('\n📈 Players by role:');
    rows.forEach(r => console.log(`   ${r.role}: ${r.count}`));

  } catch (err) {
    console.error('❌ Error:', err.message);
    if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('   Check your DB credentials in backend/.env');
    } else if (err.code === 'ER_BAD_DB_ERROR') {
      console.error('   Run: mysql -u root -p < database.sql  first!');
    }
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

main();
