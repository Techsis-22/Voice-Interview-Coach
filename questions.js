// The interview questions. "parts" are the things a good answer covers, and the words that show it.
// "ask" is the follow-up question when a part is missing. "model" is a short good answer for skills questions.
(function (root) {
  const RESULT = "result|outcome|in the end|finally|saved|improv|increas|reduc|decreas|cut|grew|won|percent|per cent|%|\\d+|half|double|faster|success|found that|discovered";
  const ACTION = "\\bi (?:\\w+ )?(?:built|made|checked|found|cleaned|wrote|spoke|asked|created|analy[sz]ed|fixed|decided|explained|worked|started|used|told|planned|organi[sz]ed|led|called|listed|compared|tested|corrected|showed|met|set|learned|learnt|taught|did|took|broke|changed|rebuilt|recalculated|helped|suggested|collected|removed)";
  const shared = [
    { id: "yourself", first: true, q: "Tell me about yourself.", hint: "Say who you are now, one thing you are proud of, and why you want this job. Aim for one minute.",
      parts: [
        { name: "What you do now", words: "analyst|graduate|student|teacher|i am an?|i'm an?|currently|work as|background|studied", ask: "How would you describe what you do, in one sentence?" },
        { name: "Proof: a project or result", words: "project|built|led|won|found|analy[sz]ed|created|dashboard|report|achiev", ask: "What is one piece of work you are proud of?" },
        { name: "Why this job", words: "looking for|want to|hope to|interested|excited|this role|this job|your company|next step|goal|apply", ask: "And why does this role interest you?" }] },
    { id: "mistake", q: "Tell me about a mistake you made, and what you did about it.", hint: "Pick a real, small mistake. Spend most of the answer on how you fixed it and what you do differently now.",
      parts: [
        { name: "The mistake", words: "mistake|wrong|error|forgot|missed|failed|incorrect|should have|overlooked", ask: "What exactly went wrong?" },
        { name: "What you did", words: ACTION, ask: "What did you do to fix it?" },
        { name: "What you learned", words: "learn|since then|now i|next time|from then|these days|always|lesson|differently", ask: "What do you do differently now?" }] },
    { id: "explain", q: "Tell me about a time you explained something difficult to someone who found it hard.", hint: "Say who the person was, how you made it simpler, and how you knew they understood.",
      parts: [
        { name: "Who and what", words: "student|manager|client|team|colleague|friend|customer|class|boss|parent|user|people|them", ask: "Who were you explaining it to?" },
        { name: "How you made it simple", words: "example|simple|simpl|picture|draw|drew|step by step|compar|story|chart|plain|everyday|like a|analogy|broke it", ask: "How did you make it easier to follow?" },
        { name: "How you knew it worked", words: "understood|understand|result|pass|asked|able to|improv|told me|could|feedback|got it|in the end", ask: "How did you know they understood?" }] },
    { id: "team", q: "Tell me about a time you worked in a team and people disagreed.", hint: "Stay fair to the other person. Show that you listened, and say how it ended.",
      parts: [
        { name: "The situation", words: "team|group|project|colleague|we were|we had|member|class", ask: "What was the team working on?" },
        { name: "How you handled it", words: "listen|asked|suggest|compromise|discuss|spoke|talk|agreed|vote|explain|meeting|both sides|calm", ask: "What did you do to move things forward?" },
        { name: "How it ended", words: RESULT + "|finished|completed|deliver|agreed|worked out", ask: "How did it end?" }] },
    { id: "why", q: "Why do you want to work here?", hint: "Name something true about the company, link it to a skill you have, and say what you would bring.",
      parts: [
        { name: "Something about the company", words: "your company|you are|you're|your (?:work|team|product|customers|values|mission)|i read|i saw|i noticed|industry|known for", ask: "What do you know about the company?" },
        { name: "What you bring", words: "i can|i bring|my (?:skill|experience|background)|i have|help|contribut|sql|power bi|excel|analysis", ask: "What would you bring to the team?" },
        { name: "What you want to learn", words: "learn|grow|develop|improve|experience|future|career", ask: "What would you like to learn here?" }] },
    { id: "deadline", q: "How do you handle several tasks that are all urgent?", hint: "Say how you choose what comes first, who you talk to, and give a short example.",
      parts: [
        { name: "How you choose", words: "priorit|important|impact|list|first|deadline|urgent|rank|order", ask: "How do you decide what comes first?" },
        { name: "Who you tell", words: "manager|tell|communicat|ask|inform|let .* know|update|agree|expectation|stakeholder", ask: "Who would you speak to about it?" },
        { name: "An example", words: "for example|for instance|once|when i|last (?:year|month|week)|there was|one time|at school|in my", ask: "Can you give me a quick example?" }] },
  ];
  const data = [
    { id: "project", q: "Walk me through a data project you worked on.", hint: "Four steps: the question, the data, what you did, and what you found.",
      parts: [
        { name: "The question", words: "question|wanted to|find out|problem|goal|aim|why|how many|which|understand", ask: "What question were you trying to answer?" },
        { name: "The data", words: "data ?set|data|rows|records|table|orders|file|csv|customers|transactions", ask: "What data did you use?" },
        { name: "What you did", words: "clean|join|query|sql|power bi|excel|python|measure|dashboard|chart|model|analy[sz]", ask: "Which tools did you use, and how?" },
        { name: "What you found", words: "found|showed|result|percent|per cent|%|discovered|turned out|insight|recommend|\\d+", ask: "What was the main finding?" }] },
    { id: "cleaning", q: "How do you clean a messy dataset?", hint: "Think about repeats, gaps, wrong types and odd values, and how you check afterwards.",
      model: "First I look at the data: how many rows, which columns, what looks odd. I remove repeated rows, decide what to do with missing values, fix dates and spellings, and look for impossible values. Then I check the totals again and write down what I changed.",
      parts: [
        { name: "Repeated rows", words: "duplicat|repeat|twice|same row", ask: "What would you do about repeated rows?" },
        { name: "Missing values", words: "missing|blank|null|empty|gap", ask: "What about missing values?" },
        { name: "Wrong types, spellings or odd values", words: "date|format|type|spelling|outlier|consisten|standardi[sz]|odd|impossible|trim", ask: "What other problems would you look for?" },
        { name: "Checking afterwards", words: "check|verify|compare|count|total|document|note|confirm|validate", ask: "How would you know the cleaning did not break anything?" }] },
    { id: "wrong", q: "Your manager says a number on your dashboard is wrong. What do you do?", hint: "Stay calm. Listen, trace the number back to its source, then fix it and tell people.",
      model: "I thank them and ask what they expected to see and why. Then I trace the number back: the filters, the calculation, then the source data. If I am wrong, I fix it and tell everyone who used it. If the number is right, I show them how it was worked out.",
      parts: [
        { name: "Listen first", words: "ask|listen|thank|understand|which number|expect|calm", ask: "What would you say to your manager first?" },
        { name: "Trace the number", words: "filter|formula|measure|source|raw|database|calculat|trace|recalculat|check|query|compare", ask: "How would you find out where the number comes from?" },
        { name: "Fix it and tell people", words: "fix|correct|tell|explain|inform|update|let .* know|show|share|communicat", ask: "What do you do once you know the answer?" }] },
    { id: "joins", q: "What is the difference between an inner join and a left join?", hint: "Think of customers and orders. What happens to a customer with no orders?",
      model: "An inner join keeps only the rows that match in both tables. A left join keeps every row from the first table, and puts blanks where the second has no match. With customers and orders, a left join still shows the customers who never ordered.",
      parts: [
        { name: "Inner join: only matches", words: "only (?:the )?(?:match|rows|record)|both tables|in both|match(?:ing|es)? (?:in|from) both|common", ask: "Which rows does an inner join keep?" },
        { name: "Left join: all of the first table", words: "(?:all|every|everything)[^.]{0,40}(?:left|first)|left table", ask: "Which rows does a left join keep?" },
        { name: "Blanks when nothing matches", words: "null|blank|empty|no match|missing|without", ask: "What do you see when there is no match?" }] },
    { id: "having", q: "In SQL, what is the difference between where and having?", hint: "One filters before the rows are grouped. The other filters after.",
      model: "Where filters rows before they are grouped. Having filters the groups afterwards, so it can use totals. For example, where keeps orders from 2026, and having keeps customers whose total is above one million.",
      parts: [
        { name: "Where: rows, before grouping", words: "before|individual|each row|rows", ask: "When does where do its filtering?" },
        { name: "Having: groups, after grouping", words: "after|group|aggregat|total|sum|count", ask: "And when does having do its filtering?" },
        { name: "An example", words: "for example|for instance|such as|like|say|orders|customers|sales", ask: "Can you give me an example?" }] },
    { id: "median", q: "When would you use the median instead of the average?", hint: "Think about salaries, when one person earns far more than everyone else.",
      model: "When a few very large or very small values would pull the average away from what is typical. Salaries and house prices are good examples. The median is the middle value, so one huge number hardly moves it.",
      parts: [
        { name: "Extreme values", words: "outlier|extreme|very (?:high|large|big|low|small)|skew|huge|few|far more", ask: "What kind of data makes the average misleading?" },
        { name: "What the median is", words: "middle|centre|center|half|sort|order", ask: "What does the median actually tell you?" },
        { name: "An example", words: "salar|income|price|house|age|for example|for instance|pay|earn", ask: "Can you give me an example?" }] },
    { id: "chart", q: "How do you choose the right chart for your data?", hint: "Start with the question, then the reader. Name one or two chart types.",
      model: "I start with the question. To compare things I use bars. To show change over time I use a line. For one number I use a card. Then I think about the reader, remove anything that is not needed, and write a title that says the finding.",
      parts: [
        { name: "Start from the question", words: "question|purpose|message|want to show|trying to|depends|goal", ask: "What do you think about before you pick a chart?" },
        { name: "Match a chart to a job", words: "bar|line|pie|scatter|map|table|card|histogram|column", ask: "Which chart would you use for change over time?" },
        { name: "Think of the reader", words: "audience|reader|manager|user|simple|clear|easy|clutter|colou?r|title|understand", ask: "How do you make it easy for the reader?" }] },
    { id: "useful", q: "How do you make sure your analysis leads to action?", hint: "Talk to the person first, lead with the finding, and end with one clear recommendation.",
      parts: [
        { name: "Know the decision", words: "ask|decision|need|goal|stakeholder|manager|question|before", ask: "What would you find out before you start?" },
        { name: "Lead with the finding", words: "finding|summary|main|key|first|clear|simple|headline|insight|story", ask: "How would you present the result?" },
        { name: "Recommend something", words: "recommend|suggest|action|next step|advi[sc]e|should|propose", ask: "What would you leave them with?" }] },
  ];
  const business = [
    { id: "requirements", q: "How do you find out what a business really needs?", hint: "Talk to people, watch the work, ask why, write it down and check you understood.",
      model: "I find out who is affected, then talk to them and watch how the work is done today. I keep asking why, because the first request is often a solution and not the problem. I write down what I heard and ask them to confirm it.",
      parts: [
        { name: "Talk to the right people", words: "interview|talk|speak|meet|ask|stakeholder|workshop|survey|user", ask: "Who would you talk to?" },
        { name: "See how it works today", words: "observe|watch|current|process|today|document|existing|shadow|now", ask: "How would you learn how the work is done today?" },
        { name: "Find the real problem", words: "why|root|problem|cause|pain|really need", ask: "How do you get past the first request to the real problem?" },
        { name: "Confirm it", words: "confirm|write|document|sign|check|agree|validate|repeat back|review", ask: "How do you make sure you understood?" }] },
    { id: "disagree", q: "Two managers want opposite things from the same project. What do you do?", hint: "Find the reason behind each request, return to the goal, and let the right person decide.",
      model: "I speak to each manager to learn the reason behind the request. Then I bring it back to the goal of the project, and lay out the options with the cost and benefit of each. If they still disagree, the project sponsor decides, and I write the decision down.",
      parts: [
        { name: "Understand each side", words: "listen|understand|why|each|both|reason|speak|talk|ask|meet", ask: "What would you want to know from each of them?" },
        { name: "Go back to the goal", words: "goal|objective|priorit|impact|value|benefit|business|cost|data|evidence", ask: "What would you use to compare the two requests?" },
        { name: "Get a decision", words: "decid|decision|sponsor|agree|compromise|escalat|document|owner|final", ask: "Who makes the final decision?" }] },
    { id: "process", q: "Tell me about something you made faster or easier.", hint: "Say how it worked before, what you changed, and how much better it got.",
      parts: [
        { name: "How it was before", words: "before|used to|was taking|slow|manual|problem|at first|by hand|previously", ask: "What was it like before?" },
        { name: "What you changed", words: ACTION + "|automat|template|changed|simplif", ask: "What did you change?" },
        { name: "How much better it got", words: "hour|minute|day|percent|per cent|%|\\d+|half|faster|less|fewer|saved|easier", ask: "How much better was it afterwards?" }] },
    { id: "story", q: "What is a user story? Give me an example.", hint: "As a, I want, so that. Then say how you know it is finished.",
      model: "A user story says who needs something, what they need and why. For example: as a shop manager, I want an alert when stock is low, so that I can reorder in time. I add acceptance criteria, which say exactly when it is finished.",
      parts: [
        { name: "Who needs it", words: "as an?\\b|who|user|customer|role|person", ask: "Who is the story written for?" },
        { name: "What and why", words: "i want|so that|so i can|because|need|why|benefit", ask: "Which part of the story gives the reason?" },
        { name: "When it is finished", words: "acceptance|criteria|done|finished|test|complete|given|when", ask: "How do you know when a story is finished?" }] },
    { id: "prioritise", q: "You have twenty requests and time for five. How do you choose?", hint: "Compare value with effort, and choose together with the people affected.",
      model: "I compare the value of each request with the effort it takes, and check for anything required by law or that blocks other work. I often sort them into must, should, could and won't for now. Then I agree the list with the people affected, and explain what is waiting and why.",
      parts: [
        { name: "Value", words: "value|impact|benefit|important|goal|customer|revenue|must", ask: "How would you judge what each request is worth?" },
        { name: "Effort or cost", words: "effort|cost|time|easy|quick|difficult|resource|risk|depend", ask: "What else matters besides value?" },
        { name: "Agree it with others", words: "agree|stakeholder|discuss|team|explain|communicat|together|sponsor|manager", ask: "Who would you agree the list with?" }] },
    { id: "scope", q: "Halfway through a project, someone asks for a big extra feature. What do you say?", hint: "Do not just say yes or no. Find the reason, show the effect, and get a decision.",
      model: "I thank them and ask what problem it solves. Then I work out the effect on time, cost and the rest of the work. I share the choices: add it and move the date, swap it for something else, or keep it for later. The sponsor decides, and I record it.",
      parts: [
        { name: "Ask why", words: "why|understand|ask|reason|problem|need", ask: "What would you ask them first?" },
        { name: "Show the effect", words: "impact|effect|time|cost|deadline|budget|delay|scope|risk", ask: "What effect could it have on the project?" },
        { name: "Give choices and get a decision", words: "option|choice|later|next phase|swap|sponsor|approv|decid|change request|priorit|record", ask: "How would the decision be made?" }] },
    { id: "success", q: "How do you know a project was a success?", hint: "Set a measure before you start, compare before and after, and ask the people who use it.",
      model: "I agree the measure before the project starts, for example the time to process an order. I record where it stands today, then compare after launch. I also ask the people using it, because a number can improve while the work gets harder.",
      parts: [
        { name: "Agree a measure first", words: "measure|kpi|metric|target|criteria|goal|before|start", ask: "When would you decide what success looks like?" },
        { name: "Compare before and after", words: "compare|baseline|after|before and after|improv|reduc|increas|track", ask: "What would you compare the result with?" },
        { name: "Ask the users", words: "feedback|user|survey|ask|customer|staff|use it|using|adopt", ask: "How would you know people are happy with it?" }] },
    { id: "tools", q: "How would you explain a complicated process to a team?", hint: "Use a simple picture, walk through one real example, then ask them to correct it.",
      parts: [
        { name: "A picture", words: "diagram|flow ?chart|map|draw|picture|visual|chart|steps|swim ?lane", ask: "What would you show them?" },
        { name: "A real example", words: "example|walk|real|case|order|story|customer|one ", ask: "How would you make it feel real?" },
        { name: "Let them correct it", words: "feedback|question|ask|correct|check|confirm|discuss|comment|missing", ask: "How would you check that it is right?" }] },
  ];
  const api = { shared, tracks: { data: { name: "Data analyst", own: data }, business: { name: "Business analyst", own: business } } };
  if (typeof module !== "undefined") module.exports = api; else root.QUESTIONS = api;
})(typeof window !== "undefined" ? window : globalThis);
