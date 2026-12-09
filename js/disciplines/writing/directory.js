// Compiled December 2026. Listings are starting points, not endorsements: policies,
// fees and open/closed status change, so confirm on the site before sending work.
export const CATEGORIES = [
  { id: 'agentdb', name: 'Find agents' }, { id: 'agency', name: 'Agencies' }, { id: 'editor', name: 'Hire an editor' },
  { id: 'community', name: 'Communities' }, { id: 'market', name: 'Places to submit' }, { id: 'screen', name: 'Screen and stage' },
  { id: 'job', name: 'Jobs and gigs' }, { id: 'safety', name: 'Stay safe' }
];
const d = (cat, name, url, cost, desc, forms = [], tip = '') => ({ cat, name, url, cost, desc, forms, tip });
const BOOKS = ['fiction', 'essay'];
export const DIRECTORY = [
  d('agentdb', 'QueryTracker', 'https://querytracker.net', 'Free, paid tier', 'Searchable agent database with query tracking and response reports.', BOOKS, 'Filter by your genre, then confirm on the agency site.'),
  d('agentdb', 'Manuscript Wish List', 'https://www.manuscriptwishlist.com', 'Free', 'Agents and editors describe what they want to receive.', BOOKS, 'Quote a specific wish in your personalisation line, only if it truly matches.'),
  d('agentdb', 'AALA member directory', 'https://aalitagents.org', 'Free', 'Association of American Literary Agents. Members agree to a code of ethics.', BOOKS),
  d('agentdb', 'Publishers Marketplace', 'https://www.publishersmarketplace.com', 'Paid', 'Deal reports: see who has actually sold books like yours.', BOOKS, 'A month of access while building your list can be enough.'),
  d('agentdb', 'Duotrope', 'https://duotrope.com', 'Paid, trial', 'Database of publishers and agents with deadline calendar.', ['fiction','poetry','essay']),

  ...[
    ['Andrea Brown Literary Agency', 'https://www.andreabrownlit.com', 'US', 'Known for children’s and young adult books.'],
    ['BookEnds Literary Agency', 'https://bookendsliterary.com', 'US', 'Broad list across commercial fiction, children’s and nonfiction.'],
    ['Bradford Literary Agency', 'https://bradfordlit.com', 'US', 'Fiction, nonfiction and children’s.'],
    ['Browne & Miller Literary Associates', 'https://www.browneandmiller.com', 'US', 'Chicago agency.'],
    ['Donald Maass Literary Agency', 'https://maassagency.com', 'US', 'Strong in genre and commercial fiction.'],
    ['Harvey Klinger', 'https://www.harveyklinger.com', 'US', 'Fiction and nonfiction.'],
    ['Jennifer De Chiara Literary Agency', 'https://www.jdlit.com', 'US', 'Fiction, nonfiction and children’s.'],
    ['Liza Dawson Associates', 'https://www.lizadawsonassociates.com', 'US', 'Fiction and nonfiction.'],
    ['The Bent Agency', 'https://www.thebentagency.com', 'US / UK', 'Adult and children’s books.'],
    ['Transatlantic Agency', 'https://www.transatlanticagency.com', 'Canada / US', 'Adult, children’s and nonfiction.'],
    ['Triada US Literary Agency', 'https://www.triadaus.com', 'US', 'Fiction and nonfiction.'],
    ['Talcott Notch Literary Services', 'https://talcottnotch.net', 'US', 'Fiction, nonfiction and children’s.'],
    ['A.M. Heath', 'https://amheath.com', 'UK', 'Long-established London agency.'],
    ['C&W Agency', 'https://cwagency.co.uk', 'UK', 'Fiction and nonfiction.'],
    ['Darley Anderson', 'https://www.darleyanderson.com', 'UK', 'Commercial fiction, nonfiction and children’s.'],
    ['David Higham Associates', 'https://www.davidhigham.co.uk', 'UK', 'Books, plus film, TV and theatre.'],
    ['Madeleine Milburn Agency', 'https://madeleinemilburn.com', 'UK', 'Adult and children’s, with film and TV.'],
    ['Peters Fraser + Dunlop', 'https://petersfraserdunlop.com', 'UK', 'Literary and talent agency.']
  ].map(([n, u, where, desc]) => d('agency', n, u, 'Commission', `${where}. ${desc}`, BOOKS, 'Read each agent’s page and submission rules before querying.')),

  d('editor', 'Editorial Freelancers Association', 'https://www.the-efa.org/hiring/', 'Free to search', 'Member directory and job list. Also publishes typical rate ranges.', [], 'Ask for a sample edit before committing.'),
  d('editor', 'Reedsy', 'https://reedsy.com', 'Marketplace', 'Vetted freelance editors, designers and marketers. Request several quotes.'),
  d('editor', 'ACES: The Society for Editing', 'https://aceseditors.org', 'Free to search', 'US-based editors’ association with an editors-for-hire directory.'),
  d('editor', 'Chartered Institute of Editing and Proofreading', 'https://www.ciep.uk', 'Free to search', 'UK directory of editorial services with graded membership.'),
  d('editor', 'Editors Canada', 'https://editors.ca', 'Free to search', 'Online directory of editors, including certified editors.'),
  d('editor', 'IPEd', 'https://www.iped-editors.org', 'Free to search', 'Find an editor in Australia and New Zealand.'),

  d('community', 'Scribophile', 'https://www.scribophile.com', 'Free, paid tier', 'Critique exchange: give critiques to receive them.', ['fiction','poetry','essay']),
  d('community', 'Critique Circle', 'https://www.critiquecircle.com', 'Free, paid tier', 'Long-running online critique workshop.', ['fiction']),
  d('community', 'Shut Up & Write!', 'https://shutupwrite.com', 'Free', 'Regular in-person and online writing sessions.'),
  d('community', 'r/PubTips', 'https://www.reddit.com/r/PubTips/', 'Free', 'Query critiques and publishing questions.', BOOKS),
  d('community', 'r/writing', 'https://www.reddit.com/r/writing/', 'Free', 'Large general discussion forum.'),
  d('community', 'r/Screenwriting', 'https://www.reddit.com/r/Screenwriting/', 'Free', 'Logline and script discussion.', ['screenplay']),
  d('community', 'Authors Guild', 'https://authorsguild.org', 'Membership', 'Advocacy, contract review for members, local chapters.', BOOKS),
  d('community', 'SCBWI', 'https://www.scbwi.org', 'Membership', 'Society of Children’s Book Writers and Illustrators.', ['fiction']),
  d('community', 'SFWA', 'https://www.sfwa.org', 'Membership', 'Science fiction and fantasy writers’ association.', ['fiction']),
  d('community', 'Mystery Writers of America', 'https://mysterywriters.org', 'Membership', 'Chapters and events for crime and mystery writers.', ['fiction']),
  d('community', 'Sisters in Crime', 'https://www.sistersincrime.org', 'Membership', 'Crime writing community with local chapters.', ['fiction']),
  d('community', 'Horror Writers Association', 'https://horror.org', 'Membership', 'Mentoring and events for horror writers.', ['fiction']),
  d('community', 'AWP', 'https://www.awpwriter.org', 'Membership', 'Writing programs association; conference and listings.', ['fiction','poetry','essay']),
  d('community', 'Meetup', 'https://www.meetup.com', 'Free to join', 'Search “writers group” near you.'),

  d('market', 'Chill Subs', 'https://www.chillsubs.com', 'Free, paid tier', 'Friendly database of literary magazines and opportunities.', ['fiction','poetry','essay']),
  d('market', 'The Submission Grinder', 'https://thegrinder.diabolicalplots.com', 'Free', 'Market search and submission tracker with response times.', ['fiction','poetry']),
  d('market', 'Poets & Writers databases', 'https://www.pw.org', 'Free', 'Literary magazines, contests, grants and small presses.', ['fiction','poetry','essay']),
  d('market', 'Authors Publish', 'https://authorspublish.com', 'Free', 'Regular lists of open calls, including paying markets.', ['fiction','poetry','essay']),
  d('market', 'Clarkesworld', 'https://clarkesworldmagazine.com', 'Pays writers', 'Science fiction and fantasy magazine.', ['fiction']),
  d('market', 'Strange Horizons', 'http://strangehorizons.com', 'Pays writers', 'Speculative fiction, poetry and nonfiction.', ['fiction','poetry','essay']),
  d('market', 'One Story', 'https://www.one-story.com', 'Pays writers', 'Publishes one literary short story per issue.', ['fiction']),
  d('market', 'The Paris Review', 'https://www.theparisreview.org', 'Pays writers', 'Prose and poetry. Highly selective.', ['fiction','poetry']),

  d('screen', 'The Black List', 'https://blcklst.com', 'Paid', 'Script hosting and paid evaluations; also a route into the Nicholl.', ['screenplay']),
  d('screen', 'Academy Nicholl Fellowships', 'https://www.oscars.org/nicholl', 'Fellowship', 'Major screenwriting fellowship. Entry routes changed recently; read the current rules.', ['screenplay']),
  d('screen', 'Austin Film Festival', 'https://austinfilmfestival.com', 'Entry fee', 'Screenplay and teleplay competition with a writers’ conference.', ['screenplay']),
  d('screen', 'Sundance Institute opportunities', 'https://www.sundance.org/deadlines', 'Varies', 'Labs, grants and fellowships with current deadlines.', ['screenplay']),
  d('screen', 'Stage 32', 'https://www.stage32.com', 'Free, paid services', 'Industry network, job board and contests.', ['screenplay']),
  d('screen', 'International Screenwriters’ Association', 'https://www.networkisa.org', 'Free, paid tier', 'Writing gigs, contests and profiles.', ['screenplay']),
  d('screen', 'InkTip', 'https://www.inktip.com', 'Paid', 'List loglines for producers to browse.', ['screenplay']),
  d('screen', 'FilmFreeway', 'https://filmfreeway.com', 'Entry fees', 'Submit to festivals and script contests.', ['screenplay']),
  d('screen', 'New Play Exchange', 'https://newplayexchange.org', 'Low cost', 'Script database that theatres search for new plays.', ['play']),
  d('screen', 'The Playwrights’ Center', 'https://pwcenter.org', 'Membership', 'Opportunities, classes and development for playwrights.', ['play']),

  d('job', 'ProBlogger Jobs', 'https://problogger.com/jobs/', 'Free to browse', 'Blogging and content writing gigs.', ['copy','essay']),
  d('job', 'Superpath', 'https://www.superpath.co', 'Free to browse', 'Content marketing jobs and community.', ['copy']),
  d('job', 'Peak Freelance', 'https://peakfreelance.com', 'Free, paid tier', 'Curated freelance writing opportunities.', ['copy']),
  d('job', 'Mediabistro', 'https://www.mediabistro.com/jobs/', 'Free to browse', 'Media, editorial and publishing roles.', ['copy','essay']),
  d('job', 'JournalismJobs', 'https://www.journalismjobs.com', 'Free to browse', 'Reporting, editing and fellowship openings.', ['essay','copy']),
  d('job', 'Bookjobs', 'https://www.bookjobs.com', 'Free', 'Entry-level publishing jobs and internships.'),
  d('job', 'Working in Content', 'https://workingincontent.com', 'Free to browse', 'Content design and strategy roles.', ['copy']),
  d('job', 'Contently', 'https://contently.com', 'Free portfolio', 'Portfolio plus a talent network brands hire from.', ['copy','essay']),
  d('job', 'Upwork', 'https://www.upwork.com', 'Takes a fee', 'Large marketplace. Competitive; niche profiles do better.', ['copy']),

  d('safety', 'Writer Beware', 'https://writerbeware.blog', 'Free', 'Documents publishing scams and bad contract terms. Search any name before you pay or sign.'),
  d('safety', 'AALA ethics', 'https://aalitagents.org', 'Free', 'What reputable agents will and will not do, including no reading fees.')
];

// Career ladders: concrete steps, ticked off and saved to the account.
export const PATHS = [
  { id: 'freelance', name: 'First paid writing in 30 days', who: 'Fastest route to income', steps: [
    ['Pick one niche you already know something about (your day job counts)', '#/work'], ['Take “Start with the reader’s words”', '#/lesson/cpy1'],
    ['Write two labelled spec samples', '#/write'], ['Publish them on your portfolio', '#/portfolio'], ['Set your floor rate with the calculator', '#/publish/rate'],
    ['Add 15 prospects to your pipeline', '#/publish/leads'], ['Send 3 personal emails every writing day', '#/publish/tools/cold'], ['Follow up after four days', '#/publish/pipeline'], ['Apply to 5 posted gigs', '#/work']] },
  { id: 'shorts', name: 'First publication credit', who: 'Stories, poems, essays', steps: [
    ['Finish one piece completely', '#/write'], ['Revise it with the Line check', '#/write'], ['Get one outside read', '#/community'],
    ['List 10 magazines you have actually sampled', '#/publish/directory'], ['Write a cover note', '#/publish/tools/cover'], ['Submit to 5 that allow simultaneous submissions', '#/publish/pipeline'], ['Start the next piece while you wait', '#/write']] },
  { id: 'novel', name: 'Book to agent', who: 'Novel or memoir', steps: [
    ['Finish and revise the full manuscript', '#/write'], ['Get beta readers or a critique partner', '#/community'], ['Write your logline', '#/publish/tools/logline'],
    ['Write and score your query', '#/publish/tools/query'], ['Write a synopsis', '#/publish/tools/synopsis'], ['Research 25 agents', '#/publish/directory'], ['Send a first batch of 8', '#/publish/pipeline'], ['Review results and revise', '#/publish/pipeline']] },
  { id: 'screenwriter', name: 'Break into screen', who: 'Film and television', steps: [
    ['Write a producible short', '#/lesson/scr6'], ['Finish one feature or pilot', '#/write'], ['Sharpen the logline', '#/publish/tools/logline'], ['Get independent coverage or peer notes', '#/publish/directory'],
    ['Choose two fellowships or contests, with deadlines', '#/publish/directory'], ['Query managers or producers who make your genre', '#/publish/tools/screenquery'], ['Start the next script', '#/write']] },
  { id: 'inhouse', name: 'Get a writing or editorial job', who: 'Staff roles in publishing, media, marketing', steps: [
    ['Translate past work into writing evidence (emails, scripts, training docs)', '#/portfolio'], ['Publish three samples', '#/portfolio'],
    ['Check job boards twice a week', '#/work'], ['Ask two people in the field for 15 minutes', '#/publish/tools/info'], ['Tailor each application to the posting', '#/work'], ['Track applications and follow up', '#/publish/pipeline']] }
];
