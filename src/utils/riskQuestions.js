export function generateRiskQuestions(draft) {
  const issue = draft.ongoingIssue || draft.problemType || 'issue'
  const isEmergency = draft.problemType === 'Emergency'
  const isHighRisk = draft.problemType === 'High-Risk'
  const cat = issue

  const common = [
    { category: cat, text: `How severely has the ${issue} affected your daily life?`, options: ['Extremely severely', 'Severely', 'Moderately', 'Slightly', 'Not at all'] },
    { category: cat, text: `How long have you been affected by the ${issue}?`, options: ['Less than a week', '1–2 weeks', '1 month', 'More than a month', 'Ongoing for years'] },
    { category: cat, text: 'How many members of your household are directly affected?', options: ['All members', 'Most members', 'Some members', 'Only one member'] },
    { category: cat, text: 'What is your most urgent need right now?', options: ['Food & water', 'Medical aid', 'Shelter', 'Financial help', 'Safety & security'] },
    { category: cat, text: 'Are you receiving any government or NGO support currently?', options: ['Yes, adequate', 'Yes, but insufficient', 'No support at all', 'Not aware of any support'] },
  ]

  let specific = []

  if (isEmergency) {
    if (['Flood', 'Tsunami', 'Cyclone / Storm'].includes(issue)) {
      specific = [
        { category: cat, text: 'Has your home been damaged or destroyed?', options: ['Completely destroyed', 'Severely damaged', 'Partially damaged', 'No damage'] },
        { category: cat, text: 'Have you been evacuated from your home?', options: ['Yes, in relief camp', 'Yes, with relatives', 'No, still at home', 'Unable to evacuate'] },
        { category: cat, text: 'Do you have access to clean drinking water?', options: ['Yes', 'Limited access', 'No access', 'Contaminated water only'] },
        { category: cat, text: 'Are roads and transport accessible in your area?', options: ['Fully accessible', 'Partially blocked', 'Mostly blocked', 'Completely cut off'] },
        { category: cat, text: 'Do you have enough food supplies?', options: ['Yes, sufficient', 'Limited for a few days', 'Running out', 'No food available'] },
        { category: cat, text: 'Are there any casualties or injuries in your household?', options: ['No injuries', 'Minor injuries', 'Serious injuries', 'Casualties reported'] },
        { category: cat, text: 'Is electricity supply disrupted in your area?', options: ['No disruption', 'Intermittent', 'Mostly disrupted', 'Completely cut off'] },
        { category: cat, text: 'Do you have access to medical facilities?', options: ['Easily accessible', 'Difficult to reach', 'Not accessible', 'No facility nearby'] },
        { category: cat, text: 'Are children and elderly people safe and cared for?', options: ['Yes, fully', 'Partially', 'Struggling', 'Need immediate help'] },
        { category: cat, text: 'What immediate relief do you need most?', options: ['Rescue & evacuation', 'Food & water', 'Medical aid', 'Temporary shelter', 'Clothing & essentials'] },
        { category: cat, text: 'How would you rate the emergency response in your area?', options: ['Excellent', 'Good', 'Poor', 'No response at all'] },
        { category: cat, text: 'What infrastructure needs immediate repair?', options: ['Roads & bridges', 'Electricity lines', 'Water supply', 'Drainage system', 'Houses & buildings'] },
        { category: cat, text: 'Do you feel safe in your current location?', options: ['Very safe', 'Somewhat safe', 'Unsafe', 'Very unsafe'] },
        { category: cat, text: 'What long-term support do you need for recovery?', options: ['House reconstruction', 'Financial compensation', 'Livelihood support', 'Psychological support', 'All of the above'] },
        { category: cat, text: 'Are you aware of early warning systems for future disasters?', options: ['Yes, well aware', 'Somewhat aware', 'Not aware', 'No system exists here'] },
      ]
    } else if (['Earthquake', 'Landslide', 'Building collapse'].includes(issue)) {
      specific = [
        { category: cat, text: 'Is your house structurally safe after the event?', options: ['Yes, fully safe', 'Minor cracks', 'Major damage', 'Collapsed/uninhabitable'] },
        { category: cat, text: 'Are there people trapped or missing in your area?', options: ['No', 'Yes, a few', 'Yes, many', 'Unknown'] },
        { category: cat, text: 'Do you have access to rescue teams?', options: ['Yes, actively helping', 'Arrived but limited', 'Not yet arrived', 'No rescue team'] },
        { category: cat, text: 'Are roads accessible for emergency vehicles?', options: ['Fully accessible', 'Partially blocked', 'Mostly blocked', 'Completely blocked'] },
        { category: cat, text: 'Do you have access to clean water and food?', options: ['Yes', 'Limited', 'No', 'Contaminated only'] },
        { category: cat, text: 'Are medical teams available in your area?', options: ['Yes, adequate', 'Limited', 'Not available', 'Need more'] },
        { category: cat, text: 'Have you received any temporary shelter?', options: ['Yes, adequate', 'Yes, but insufficient', 'No', 'Still waiting'] },
        { category: cat, text: 'Are aftershocks or secondary risks still occurring?', options: ['No', 'Occasionally', 'Frequently', 'Constantly'] },
        { category: cat, text: 'What is the condition of public infrastructure?', options: ['Intact', 'Minor damage', 'Severely damaged', 'Completely destroyed'] },
        { category: cat, text: 'What is your biggest concern for recovery?', options: ['Rebuilding home', 'Finding missing people', 'Medical treatment', 'Financial recovery', 'Psychological trauma'] },
        { category: cat, text: 'Do you feel safe staying in your current location?', options: ['Yes', 'Somewhat', 'No', 'Need to relocate'] },
        { category: cat, text: 'What long-term support is needed?', options: ['House reconstruction', 'Financial aid', 'Livelihood support', 'Mental health support', 'All of the above'] },
        { category: cat, text: 'Are children attending school after the event?', options: ['Yes, resumed', 'Partially', 'No, schools damaged', 'No, too traumatized'] },
        { category: cat, text: 'How would you rate the government response?', options: ['Excellent', 'Good', 'Average', 'Poor', 'No response'] },
        { category: cat, text: 'Are you aware of disaster preparedness measures?', options: ['Yes, fully', 'Somewhat', 'No', 'Need training'] },
      ]
    } else {
      // Disease outbreak / Epidemic / Pandemic
      specific = [
        { category: cat, text: 'Have any members of your household been affected by the disease?', options: ['Yes, multiple members', 'Yes, one member', 'No', 'Suspected but unconfirmed'] },
        { category: cat, text: 'Do you have access to medical treatment?', options: ['Yes, easily', 'Difficult to access', 'Not available', 'Too expensive'] },
        { category: cat, text: 'Are you aware of the symptoms and prevention measures?', options: ['Fully aware', 'Somewhat aware', 'Not aware', 'Misinformation spreading'] },
        { category: cat, text: 'Do you have access to medicines and healthcare supplies?', options: ['Yes, sufficient', 'Limited', 'No access', 'Very expensive'] },
        { category: cat, text: 'Has the outbreak affected your livelihood or income?', options: ['Severely', 'Moderately', 'Slightly', 'Not at all'] },
        { category: cat, text: 'Are health workers visiting your area regularly?', options: ['Yes, regularly', 'Occasionally', 'Rarely', 'Never'] },
        { category: cat, text: 'Do you have access to clean water and sanitation?', options: ['Yes', 'Limited', 'No', 'Contaminated'] },
        { category: cat, text: 'Are schools and public places closed due to the outbreak?', options: ['Yes, all closed', 'Partially closed', 'No closures', 'Reopening soon'] },
        { category: cat, text: 'Are you following isolation or quarantine guidelines?', options: ['Yes, strictly', 'Partially', 'No, not possible', 'Not aware of guidelines'] },
        { category: cat, text: 'What support do you need most during this outbreak?', options: ['Medicines', 'Medical staff', 'Food & essentials', 'Awareness & information', 'Financial support'] },
        { category: cat, text: 'How would you rate the health response in your area?', options: ['Excellent', 'Good', 'Poor', 'No response'] },
        { category: cat, text: 'Are vaccination or prevention programs available?', options: ['Yes, accessible', 'Limited availability', 'Not available', 'Not aware'] },
        { category: cat, text: 'Has mental health been affected due to the outbreak?', options: ['Severely', 'Moderately', 'Slightly', 'Not at all'] },
        { category: cat, text: 'What long-term health improvements are needed?', options: ['More hospitals', 'Better medicines', 'Health awareness', 'Sanitation improvement', 'All of the above'] },
        { category: cat, text: 'Do you trust the information provided by authorities?', options: ['Fully trust', 'Somewhat trust', 'Do not trust', 'Confused by conflicting info'] },
      ]
    }
  } else if (isHighRisk) {
    if (issue === 'Drought') {
      specific = [
        { category: cat, text: 'How severe is the water shortage in your area?', options: ['Extreme', 'Severe', 'Moderate', 'Mild'] },
        { category: cat, text: 'What is your current source of water?', options: ['Tanker supply', 'Borewell', 'River/pond', 'Purchased water', 'No source'] },
        { category: cat, text: 'Has the drought affected your crops or livestock?', options: ['Completely destroyed', 'Severely affected', 'Partially affected', 'Not affected'] },
        { category: cat, text: 'Are you facing food shortage due to drought?', options: ['Severe shortage', 'Moderate shortage', 'Mild shortage', 'No shortage'] },
        { category: cat, text: 'Has your income been affected by the drought?', options: ['Completely lost income', 'Severely reduced', 'Slightly reduced', 'Not affected'] },
        { category: cat, text: 'Are you receiving any water supply from the government?', options: ['Yes, regularly', 'Occasionally', 'Rarely', 'No'] },
        { category: cat, text: 'Are there any migration issues due to drought?', options: ['Many families migrated', 'Some migrated', 'Few migrated', 'No migration'] },
        { category: cat, text: 'Do you have access to drought-resistant seeds or farming support?', options: ['Yes', 'Limited', 'No', 'Not a farmer'] },
        { category: cat, text: 'What is the condition of groundwater in your area?', options: ['Good', 'Declining', 'Very low', 'Completely depleted'] },
        { category: cat, text: 'What support do you need most?', options: ['Water supply', 'Food aid', 'Financial support', 'Farming assistance', 'Employment'] },
        { category: cat, text: 'Are health issues like dehydration or malnutrition reported?', options: ['Frequently', 'Occasionally', 'Rarely', 'Not reported'] },
        { category: cat, text: 'How would you rate government drought relief efforts?', options: ['Excellent', 'Good', 'Poor', 'No efforts'] },
        { category: cat, text: 'Are rainwater harvesting or water conservation methods used?', options: ['Yes, widely', 'Some areas', 'Rarely', 'Not at all'] },
        { category: cat, text: 'What long-term solution is needed for water security?', options: ['Reservoirs/dams', 'Rainwater harvesting', 'Canal irrigation', 'Groundwater recharge', 'All of the above'] },
        { category: cat, text: 'Do you feel the drought situation will improve soon?', options: ['Yes, optimistic', 'Uncertain', 'No, worsening', 'Depends on rainfall'] },
      ]
    } else {
      specific = [
        { category: cat, text: `How long has the ${issue} problem been affecting your area?`, options: ['Less than a month', '1–6 months', '6 months–1 year', 'More than a year'] },
        { category: cat, text: `What is the main impact of ${issue} on your daily life?`, options: ['Health issues', 'Loss of income', 'Displacement', 'Environmental damage', 'All of the above'] },
        { category: cat, text: 'Are children and elderly people specially affected?', options: ['Yes, severely', 'Moderately', 'Slightly', 'Not specifically'] },
        { category: cat, text: 'Do you have access to healthcare for related health issues?', options: ['Yes, easily', 'Difficult', 'Not available', 'Too expensive'] },
        { category: cat, text: 'Has your income or livelihood been affected?', options: ['Severely', 'Moderately', 'Slightly', 'Not affected'] },
        { category: cat, text: 'Are you aware of any government schemes to address this issue?', options: ['Yes, fully aware', 'Somewhat aware', 'Not aware', 'No schemes exist'] },
        { category: cat, text: 'Is the local administration taking action on this issue?', options: ['Yes, actively', 'Partially', 'Very little', 'No action'] },
        { category: cat, text: 'Do you feel safe in your area given this risk?', options: ['Very safe', 'Somewhat safe', 'Unsafe', 'Very unsafe'] },
        { category: cat, text: 'What immediate action is needed to address this issue?', options: ['Government intervention', 'NGO support', 'Community action', 'Awareness programs', 'All of the above'] },
        { category: cat, text: 'Are there any environmental or health risks associated?', options: ['Yes, severe', 'Moderate', 'Minor', 'None'] },
        { category: cat, text: 'What resources are most needed in your area?', options: ['Medical support', 'Financial aid', 'Infrastructure repair', 'Food & water', 'Technical support'] },
        { category: cat, text: 'How would you rate the quality of life in your area currently?', options: ['Good', 'Average', 'Poor', 'Very poor'] },
        { category: cat, text: 'Are community members working together to address this issue?', options: ['Yes, strongly', 'Somewhat', 'Rarely', 'No cooperation'] },
        { category: cat, text: 'What long-term improvement is needed?', options: ['Policy changes', 'Infrastructure development', 'Awareness & education', 'Financial support', 'All of the above'] },
        { category: cat, text: 'Do you believe the situation will improve in the next year?', options: ['Yes, definitely', 'Possibly', 'Unlikely', 'No, worsening'] },
      ]
    }
  } else {
    // General Issues
    specific = [
      { category: cat, text: `How long has ${issue} been a problem in your area?`, options: ['Less than 6 months', '6 months–1 year', '1–3 years', 'More than 3 years'] },
      { category: cat, text: `How severely does ${issue} affect your daily life?`, options: ['Extremely', 'Significantly', 'Moderately', 'Slightly'] },
      { category: cat, text: 'Which age group is most affected?', options: ['Children', 'Youth', 'Adults', 'Elderly', 'All equally'] },
      { category: cat, text: 'Are women and girls specifically affected?', options: ['Yes, severely', 'Somewhat', 'Equally as others', 'Not specifically'] },
      { category: cat, text: 'Is the local government aware of this issue?', options: ['Yes, taking action', 'Aware but inactive', 'Not aware', 'Ignoring the issue'] },
      { category: cat, text: 'Are there any NGOs or organizations working on this issue?', options: ['Yes, actively', 'Some presence', 'Rarely', 'None'] },
      { category: cat, text: 'Has the issue worsened in recent years?', options: ['Yes, significantly', 'Slightly worsened', 'Remained same', 'Improved slightly'] },
      { category: cat, text: 'What is the root cause of this issue in your area?', options: ['Poverty', 'Lack of education', 'Government neglect', 'Social factors', 'Environmental factors'] },
      { category: cat, text: 'Do community members speak openly about this issue?', options: ['Yes, openly', 'Somewhat', 'Rarely', 'It is a taboo topic'] },
      { category: cat, text: 'What type of support would help most?', options: ['Awareness programs', 'Legal support', 'Financial aid', 'Community programs', 'Government policy'] },
      { category: cat, text: 'Are children\'s rights and welfare protected in your area?', options: ['Yes, well protected', 'Partially', 'Poorly protected', 'Not protected'] },
      { category: cat, text: 'Do you feel safe reporting issues to authorities?', options: ['Yes, fully safe', 'Somewhat safe', 'Unsafe', 'No, fear of retaliation'] },
      { category: cat, text: 'What is the impact on education and employment?', options: ['Severe impact', 'Moderate impact', 'Minor impact', 'No impact'] },
      { category: cat, text: 'Are there any awareness programs running in your area?', options: ['Yes, regularly', 'Occasionally', 'Rarely', 'None'] },
      { category: cat, text: 'What long-term change is needed to resolve this issue?', options: ['Policy reform', 'Education & awareness', 'Economic development', 'Community empowerment', 'All of the above'] },
    ]
  }

  const qs = [...common, ...specific]

  if (draft.urgency === 'High') {
    qs.push({ category: 'Urgent Action', text: 'What single most important action should be taken immediately in your area?', options: ['Deploy emergency teams', 'Distribute relief materials', 'Restore basic services', 'Provide medical aid', 'Ensure safety & security'] })
  }

  return qs
}
