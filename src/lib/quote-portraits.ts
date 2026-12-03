/**
 * A portrait for every quote author: [image path on upload.wikimedia.org,
 * Wikipedia article]. Each was checked to exist and download (photos, or
 * paintings and busts for figures from before photography). Served through
 * /api/v1/portrait so the page's image policy stays "self only".
 */
export const PORTRAITS: Record<string, [string, string]> = {
  "A. P. J. Abdul Kalam": [
    "wikipedia/commons/thumb/6/6e/A._P._J._Abdul_Kalam.jpg/330px-A._P._J._Abdul_Kalam.jpg",
    "A._P._J._Abdul_Kalam",
  ],
  "Abraham Lincoln": [
    "wikipedia/commons/thumb/a/ab/Abraham_Lincoln_O-77_matte_collodion_print.jpg/330px-Abraham_Lincoln_O-77_matte_collodion_print.jpg",
    "Abraham_Lincoln",
  ],
  "Ada Lovelace": [
    "wikipedia/commons/thumb/4/4c/Ada_Lovelace_daguerreotype_by_Antoine_Claudet_1843_-_cropped.png/330px-Ada_Lovelace_daguerreotype_by_Antoine_Claudet_1843_-_cropped.png",
    "Ada_Lovelace",
  ],
  "Akira Kurosawa": [
    "wikipedia/commons/thumb/4/48/Akirakurosawa-onthesetof7samurai-1953-page88.jpg/330px-Akirakurosawa-onthesetof7samurai-1953-page88.jpg",
    "Akira_Kurosawa",
  ],
  "Alan Turing": [
    "wikipedia/commons/thumb/c/ce/Alan_turing_header.jpg/330px-Alan_turing_header.jpg",
    "Alan_Turing",
  ],
  "Albert Camus": [
    "wikipedia/commons/thumb/0/08/Albert_Camus%2C_gagnant_de_prix_Nobel%2C_portrait_en_buste%2C_pos%C3%A9_au_bureau%2C_faisant_face_%C3%A0_gauche%2C_cigarette_de_tabagisme.jpg/330px-Albert_Camus%2C_gagnant_de_prix_Nobel%2C_portrait_en_buste%2C_pos%C3%A9_au_bureau%2C_faisant_face_%C3%A0_gauche%2C_cigarette_de_tabagisme.jpg",
    "Albert_Camus",
  ],
  "Albert Einstein": [
    "wikipedia/commons/thumb/2/28/Albert_Einstein_Head_cleaned.jpg/330px-Albert_Einstein_Head_cleaned.jpg",
    "Albert_Einstein",
  ],
  "Aldous Huxley": [
    "wikipedia/commons/thumb/a/a9/ALDOUS_LEONARD_HUXLEY_1894_-_1963_NOVELISTA_ENSAYISTA_Y_POETA_INGLES_%2813451350533%29.jpg/330px-ALDOUS_LEONARD_HUXLEY_1894_-_1963_NOVELISTA_ENSAYISTA_Y_POETA_INGLES_%2813451350533%29.jpg",
    "Aldous_Huxley",
  ],
  "Amanda Gorman": [
    "wikipedia/commons/thumb/d/d6/Amanda_Gorman_2021_%283x4_crop%29.jpg/330px-Amanda_Gorman_2021_%283x4_crop%29.jpg",
    "Amanda_Gorman",
  ],
  "Amelia Earhart": [
    "wikipedia/commons/thumb/7/72/Amelia_Earhart_standing_under_nose_of_her_Lockheed_Model_10-E_Electra%2C_small_%28cropped%29.jpg/330px-Amelia_Earhart_standing_under_nose_of_her_Lockheed_Model_10-E_Electra%2C_small_%28cropped%29.jpg",
    "Amelia_Earhart",
  ],
  "Andy Warhol": [
    "wikipedia/commons/thumb/6/6c/Andy_Warhol_by_Bernard_Gotfryd_1980.png/330px-Andy_Warhol_by_Bernard_Gotfryd_1980.png",
    "Andy_Warhol",
  ],
  "Anne Frank": [
    "wikipedia/commons/thumb/6/6b/Anne_Frank_passport_photo%2C_May_1942_%28cropped%29.jpg/330px-Anne_Frank_passport_photo%2C_May_1942_%28cropped%29.jpg",
    "Anne_Frank",
  ],
  "Antoine de Saint-Exupéry": [
    "wikipedia/commons/thumb/7/72/Antoine_de_Saint-Euxpery_%281920%29.jpg/330px-Antoine_de_Saint-Euxpery_%281920%29.jpg",
    "Antoine_de_Saint-Exupéry",
  ],
  Archimedes: [
    "wikipedia/commons/thumb/e/e7/Domenico-Fetti_Archimedes_1620.jpg/330px-Domenico-Fetti_Archimedes_1620.jpg",
    "Archimedes",
  ],
  "Arianna Huffington": [
    "wikipedia/commons/thumb/c/ce/Arianna_Huffington_2011_Shankbone_2.JPG/330px-Arianna_Huffington_2011_Shankbone_2.JPG",
    "Arianna_Huffington",
  ],
  Aristotle: [
    "wikipedia/commons/thumb/a/ae/Aristotle_Altemps_Inv8575.jpg/330px-Aristotle_Altemps_Inv8575.jpg",
    "Aristotle",
  ],
  "Arthur Ashe": [
    "wikipedia/commons/thumb/d/db/Arthur_Ashe_in_the_1966_%28cropped%29.jpg/330px-Arthur_Ashe_in_the_1966_%28cropped%29.jpg",
    "Arthur_Ashe",
  ],
  "Audre Lorde": [
    "wikipedia/commons/thumb/5/56/Audre_Lorde%2C_1970%E2%80%931978.jpg/330px-Audre_Lorde%2C_1970%E2%80%931978.jpg",
    "Audre_Lorde",
  ],
  "Audrey Hepburn": [
    "wikipedia/commons/thumb/7/74/AudreyKHepburn.jpg/330px-AudreyKHepburn.jpg",
    "Audrey_Hepburn",
  ],
  "B. R. Ambedkar": [
    "wikipedia/commons/thumb/a/a9/Dr._Bhimrao_Ambedkar_%28lighting%29.jpg/330px-Dr._Bhimrao_Ambedkar_%28lighting%29.jpg",
    "B._R._Ambedkar",
  ],
  "Babe Ruth": [
    "wikipedia/commons/thumb/1/13/Babe_Ruth2.jpg/330px-Babe_Ruth2.jpg",
    "Babe_Ruth",
  ],
  "Barack Obama": [
    "wikipedia/commons/thumb/8/8d/President_Barack_Obama.jpg/330px-President_Barack_Obama.jpg",
    "Barack_Obama",
  ],
  "Baruch Spinoza": [
    "wikipedia/commons/thumb/e/ea/Spinoza.jpg/330px-Spinoza.jpg",
    "Baruch_Spinoza",
  ],
  "Benjamin Franklin": [
    "wikipedia/commons/thumb/8/87/Joseph_Siffrein_Duplessis_-_Benjamin_Franklin_-_Google_Art_Project.jpg/330px-Joseph_Siffrein_Duplessis_-_Benjamin_Franklin_-_Google_Art_Project.jpg",
    "Benjamin_Franklin",
  ],
  "Bertrand Russell": [
    "wikipedia/commons/thumb/f/f4/Bertrand_Russell_in_1936.jpg/330px-Bertrand_Russell_in_1936.jpg",
    "Bertrand_Russell",
  ],
  Beyoncé: [
    "wikipedia/commons/thumb/b/b7/Beyonc%C3%A9_-_Tottenham_Hotspur_Stadium_-_1st_June_2023_%2810_of_118%29_%2852946364598%29_%28best_crop%29.jpg/330px-Beyonc%C3%A9_-_Tottenham_Hotspur_Stadium_-_1st_June_2023_%2810_of_118%29_%2852946364598%29_%28best_crop%29.jpg",
    "Beyoncé",
  ],
  "Bill Gates": [
    "wikipedia/commons/thumb/d/d9/Bill_Gates_at_the_European_Commission_-_P067383-987995_%28cropped%29_5.jpg/330px-Bill_Gates_at_the_European_Commission_-_P067383-987995_%28cropped%29_5.jpg",
    "Bill_Gates",
  ],
  "Bill Russell": [
    "wikipedia/commons/thumb/d/d3/Bill_russell_dribbling_%28cropped%29.jpg/330px-Bill_russell_dribbling_%28cropped%29.jpg",
    "Bill_Russell",
  ],
  "Bill Walsh": ["wikipedia/commons/3/35/Coach_Bill_Walsh.jpg", "Bill_Walsh"],
  "Billie Jean King": [
    "wikipedia/commons/thumb/b/bd/Billie_Jean_King_at_the_2026_Sundance_Film_Festival_02_%28crop_2%29.jpg/330px-Billie_Jean_King_at_the_2026_Sundance_Film_Festival_02_%28crop_2%29.jpg",
    "Billie_Jean_King",
  ],
  "Blaise Pascal": [
    "wikipedia/commons/thumb/d/d5/Blaise_Pascal_Versailles%2C_circa_1690.JPG/330px-Blaise_Pascal_Versailles%2C_circa_1690.JPG",
    "Blaise_Pascal",
  ],
  "Bob Dylan": [
    "wikipedia/commons/thumb/2/2a/DylanYoungKilkenny140719v2_%2850_of_52%29_%2852246124397%29_%28cropped%29.jpg/330px-DylanYoungKilkenny140719v2_%2850_of_52%29_%2852246124397%29_%28cropped%29.jpg",
    "Bob_Dylan",
  ],
  "Bob Marley": [
    "wikipedia/commons/thumb/d/d6/Bob_Marley_circa_1976_%28cropped%29.jpg/330px-Bob_Marley_circa_1976_%28cropped%29.jpg",
    "Bob_Marley",
  ],
  "Booker T. Washington": [
    "wikipedia/commons/thumb/1/1b/Booker_T_Washington_retouched_flattened-crop.jpg/330px-Booker_T_Washington_retouched_flattened-crop.jpg",
    "Booker_T._Washington",
  ],
  "Brené Brown": [
    "wikipedia/commons/thumb/0/0a/Bren%C3%A9_Brown_and_Malcolm_Gladwell_at_SXSW_2025_06_%28cropped%29.jpg/330px-Bren%C3%A9_Brown_and_Malcolm_Gladwell_at_SXSW_2025_06_%28cropped%29.jpg",
    "Brené_Brown",
  ],
  "Bruce Lee": [
    "wikipedia/commons/thumb/1/1e/Bruce_Lee_as_Chen_Zhen_%284x5_cropped%29.jpg/330px-Bruce_Lee_as_Chen_Zhen_%284x5_cropped%29.jpg",
    "Bruce_Lee",
  ],
  "C. S. Lewis": [
    "wikipedia/commons/thumb/2/27/CS_Lewis_photo_on_dust_jacket.jpg/330px-CS_Lewis_photo_on_dust_jacket.jpg",
    "C._S._Lewis",
  ],
  "Carl Jung": [
    "wikipedia/commons/thumb/5/5b/ETH-BIB-Jung%2C_Carl_Gustav_%281875-1961%29-Portrait-Portr_14163_%28cropped%29.tif/lossy-page1-330px-ETH-BIB-Jung%2C_Carl_Gustav_%281875-1961%29-Portrait-Portr_14163_%28cropped%29.tif.jpg",
    "Carl_Jung",
  ],
  "Carl Sagan": [
    "wikipedia/commons/b/be/Carl_Sagan_Planetary_Society.JPG",
    "Carl_Sagan",
  ],
  "Catherine the Great": [
    "wikipedia/commons/thumb/7/72/Catherine_II_after_Roslin%2C_Rokotov_%281780s%2C_Kunsthistorisches_Museum%29.jpg/330px-Catherine_II_after_Roslin%2C_Rokotov_%281780s%2C_Kunsthistorisches_Museum%29.jpg",
    "Catherine_the_Great",
  ],
  "Chadwick Boseman": [
    "wikipedia/commons/thumb/e/e8/Chadwick_Boseman_by_Gage_Skidmore_July_2017_%28cropped%29.jpg/330px-Chadwick_Boseman_by_Gage_Skidmore_July_2017_%28cropped%29.jpg",
    "Chadwick_Boseman",
  ],
  "Charles Darwin": [
    "wikipedia/commons/thumb/2/2e/Charles_Darwin_seated_crop.jpg/330px-Charles_Darwin_seated_crop.jpg",
    "Charles_Darwin",
  ],
  "Charles Dickens": [
    "wikipedia/commons/thumb/a/aa/Dickens_Gurney_head.jpg/330px-Dickens_Gurney_head.jpg",
    "Charles_Dickens",
  ],
  "Charles Eames": [
    "wikipedia/commons/thumb/4/4a/Charles_Eames_in_Arts_%26_Architecture%2C_January_1945_%28page_41_crop%29.jpg/330px-Charles_Eames_in_Arts_%26_Architecture%2C_January_1945_%28page_41_crop%29.jpg",
    "Charles_Eames",
  ],
  "Charlie Chaplin": [
    "wikipedia/commons/thumb/8/82/Charlie_Chaplin_portrait_Getty_1739411952.jpg/330px-Charlie_Chaplin_portrait_Getty_1739411952.jpg",
    "Charlie_Chaplin",
  ],
  "Charlotte Brontë": [
    "wikipedia/commons/thumb/f/f6/Charlotte_Bront%C3%AB_by_Patrick_Branwell_Bront%C3%AB_restored.jpg/330px-Charlotte_Bront%C3%AB_by_Patrick_Branwell_Bront%C3%AB_restored.jpg",
    "Charlotte_Brontë",
  ],
  "Chimamanda Ngozi Adichie": [
    "wikipedia/commons/thumb/7/7b/Chimamanda_Ngozi_Adichie_%282015%29.png/330px-Chimamanda_Ngozi_Adichie_%282015%29.png",
    "Chimamanda_Ngozi_Adichie",
  ],
  "Chinua Achebe": [
    "wikipedia/commons/thumb/e/e3/Chinua_Achebe%2C_1966.jpg/330px-Chinua_Achebe%2C_1966.jpg",
    "Chinua_Achebe",
  ],
  "Chris Hadfield": [
    "wikipedia/commons/thumb/0/0c/Chris_Hadfield_2011.jpg/330px-Chris_Hadfield_2011.jpg",
    "Chris_Hadfield",
  ],
  "Christopher Reeve": [
    "wikipedia/commons/thumb/2/2e/C_Reeve_in_Marriage_of_Figaro_Opening_night_1985.jpg/330px-C_Reeve_in_Marriage_of_Figaro_Opening_night_1985.jpg",
    "Christopher_Reeve",
  ],
  "Chuck Close": ["wikipedia/commons/5/5a/Chuck_Close.jpg", "Chuck_Close"],
  Cicero: [
    "wikipedia/commons/thumb/8/8a/Bust_of_Cicero_%281st-cent._BC%29_-_Palazzo_Nuovo_-_Musei_Capitolini_-_Rome_2016.jpg/330px-Bust_of_Cicero_%281st-cent._BC%29_-_Palazzo_Nuovo_-_Musei_Capitolini_-_Rome_2016.jpg",
    "Cicero",
  ],
  Cleopatra: [
    "wikipedia/commons/thumb/3/3e/Kleopatra-VII.-Altes-Museum-Berlin1.jpg/330px-Kleopatra-VII.-Altes-Museum-Berlin1.jpg",
    "Cleopatra",
  ],
  "Coco Chanel": [
    "wikipedia/commons/thumb/2/22/Coco_Chanel_in_Los_Angeles%2C_1931_%28cropped%29.jpg/330px-Coco_Chanel_in_Los_Angeles%2C_1931_%28cropped%29.jpg",
    "Coco_Chanel",
  ],
  "Colin Powell": [
    "wikipedia/commons/thumb/2/22/Colin_Powell_official_Secretary_of_State_photo.jpg/330px-Colin_Powell_official_Secretary_of_State_photo.jpg",
    "Colin_Powell",
  ],
  Confucius: [
    "wikipedia/commons/thumb/7/7e/Confucius%2C_fresco_from_a_Western_Han_tomb_of_Dongping_County%2C_Shandong_province%2C_China_%28cropped%29.jpg/330px-Confucius%2C_fresco_from_a_Western_Han_tomb_of_Dongping_County%2C_Shandong_province%2C_China_%28cropped%29.jpg",
    "Confucius",
  ],
  "Cristiano Ronaldo": [
    "wikipedia/commons/thumb/2/26/Cristiano_Ronaldo_Croatia_v_Portugal_2_July_2026-075_%28cropped%29.jpg/330px-Cristiano_Ronaldo_Croatia_v_Portugal_2_July_2026-075_%28cropped%29.jpg",
    "Cristiano_Ronaldo",
  ],
  "Denzel Washington": [
    "wikipedia/commons/thumb/c/cc/Denzel_Washington_at_the_2025_Cannes_Film_Festival.jpg/330px-Denzel_Washington_at_the_2025_Cannes_Film_Festival.jpg",
    "Denzel_Washington",
  ],
  "Desmond Tutu": [
    "wikipedia/commons/thumb/e/e4/Archbishop-Tutu-medium.jpg/330px-Archbishop-Tutu-medium.jpg",
    "Desmond_Tutu",
  ],
  "Dolly Parton": [
    "wikipedia/commons/thumb/8/8c/Young-Dolly-Parton_%28higher_quality_scan%29_%28cropped%29.jpg/330px-Young-Dolly-Parton_%28higher_quality_scan%29_%28cropped%29.jpg",
    "Dolly_Parton",
  ],
  "Dolores Huerta": [
    "wikipedia/commons/thumb/c/cf/Rally_for_Impeachment_of_Richard_Nixon%2C_Whitman_Auditorim%2C_Brooklyn_College._Photos_by_Bill_Andrews._Apr_17%2C_1974_Slide_30_Edit.png/330px-Rally_for_Impeachment_of_Richard_Nixon%2C_Whitman_Auditorim%2C_Brooklyn_College._Photos_by_Bill_Andrews._Apr_17%2C_1974_Slide_30_Edit.png",
    "Dolores_Huerta",
  ],
  Drake: [
    "wikipedia/commons/thumb/1/15/Drake_at_The_Carter_Effect_2017_%2836818935200%29_%28cropped%29.jpg/330px-Drake_at_The_Carter_Effect_2017_%2836818935200%29_%28cropped%29.jpg",
    "Drake_(musician)",
  ],
  "Duke Ellington": [
    "wikipedia/commons/thumb/a/af/Duke_Ellington_-_publicity.JPG/330px-Duke_Ellington_-_publicity.JPG",
    "Duke_Ellington",
  ],
  "Dwayne Johnson": [
    "wikipedia/commons/thumb/7/7e/Dwayne_Johnson-1764_%284x5_cropped_with_moderate_headroom%29.jpg/330px-Dwayne_Johnson-1764_%284x5_cropped_with_moderate_headroom%29.jpg",
    "Dwayne_Johnson",
  ],
  "Dwight D. Eisenhower": [
    "wikipedia/commons/thumb/6/63/Dwight_D._Eisenhower%2C_official_photo_portrait%2C_May_29%2C_1959.jpg/330px-Dwight_D._Eisenhower%2C_official_photo_portrait%2C_May_29%2C_1959.jpg",
    "Dwight_D._Eisenhower",
  ],
  "Eleanor Roosevelt": [
    "wikipedia/commons/thumb/7/7d/Eleanor_Roosevelt_at_the_United_Nations%2C_circa_1946-1947_%283x4_cropped%29.jpg/330px-Eleanor_Roosevelt_at_the_United_Nations%2C_circa_1946-1947_%283x4_cropped%29.jpg",
    "Eleanor_Roosevelt",
  ],
  "Eliud Kipchoge": [
    "wikipedia/commons/thumb/f/fc/Eliud_Kipchoge_in_Berlin_-_2015_%28cropped%29.jpg/330px-Eliud_Kipchoge_in_Berlin_-_2015_%28cropped%29.jpg",
    "Eliud_Kipchoge",
  ],
  "Elizabeth I": [
    "wikipedia/commons/thumb/a/af/Darnley_stage_3.jpg/330px-Darnley_stage_3.jpg",
    "Elizabeth_I",
  ],
  "Elizabeth II": [
    "wikipedia/commons/thumb/1/11/Queen_Elizabeth_II_official_portrait_for_1959_tour_%28retouched%29_%28cropped%29_%283-to-4_aspect_ratio%29.jpg/330px-Queen_Elizabeth_II_official_portrait_for_1959_tour_%28retouched%29_%28cropped%29_%283-to-4_aspect_ratio%29.jpg",
    "Elizabeth_II",
  ],
  "Ella Fitzgerald": [
    "wikipedia/commons/thumb/a/a4/Ella_Fitzgerald_6_%28cropped%29.jpg/330px-Ella_Fitzgerald_6_%28cropped%29.jpg",
    "Ella_Fitzgerald",
  ],
  "Ellen Johnson Sirleaf": [
    "wikipedia/commons/a/ad/Ellen_Johnson-Sirleaf_%282022%29_%28cropped%29.jpg",
    "Ellen_Johnson_Sirleaf",
  ],
  "Elon Musk": [
    "wikipedia/commons/thumb/6/69/Elon_Musk_-_54820081119_%283x4_cropped%2C_Rule_of_thirds%29.jpg/330px-Elon_Musk_-_54820081119_%283x4_cropped%2C_Rule_of_thirds%29.jpg",
    "Elon_Musk",
  ],
  "Emily Dickinson": [
    "wikipedia/commons/thumb/5/56/Black-white_photograph_of_Emily_Dickinson2.png/330px-Black-white_photograph_of_Emily_Dickinson2.png",
    "Emily_Dickinson",
  ],
  Epictetus: [
    "wikipedia/commons/thumb/c/c0/Epicteti_Enchiridion_Latinis_versibus_adumbratum_%28Oxford_1715%29_frontispiece_%28cropped%29.jpg/330px-Epicteti_Enchiridion_Latinis_versibus_adumbratum_%28Oxford_1715%29_frontispiece_%28cropped%29.jpg",
    "Epictetus",
  ],
  "Ernest Hemingway": [
    "wikipedia/commons/thumb/2/28/ErnestHemingway.jpg/330px-ErnestHemingway.jpg",
    "Ernest_Hemingway",
  ],
  "Estée Lauder": [
    "wikipedia/commons/thumb/7/7e/Estee_Lauder_NYWTS.jpg/330px-Estee_Lauder_NYWTS.jpg",
    "Estée_Lauder_(businesswoman)",
  ],
  "Fannie Lou Hamer": [
    "wikipedia/commons/thumb/8/80/Fannie_Lou_Hamer_1964-08-22.png/330px-Fannie_Lou_Hamer_1964-08-22.png",
    "Fannie_Lou_Hamer",
  ],
  "Florence Nightingale": [
    "wikipedia/commons/thumb/a/ab/Florence_Nightingale_%28H_Hering_NPG_x82368%29.jpg/330px-Florence_Nightingale_%28H_Hering_NPG_x82368%29.jpg",
    "Florence_Nightingale",
  ],
  "Franklin D. Roosevelt": [
    "wikipedia/commons/thumb/f/fd/FDR-1944-Campaign-Portrait_%283x4_retouched%2C_cropped%29.jpg/330px-FDR-1944-Campaign-Portrait_%283x4_retouched%2C_cropped%29.jpg",
    "Franklin_D._Roosevelt",
  ],
  "Frederick Douglass": [
    "wikipedia/commons/thumb/d/d0/Frederick_Douglass_%28circa_1879%29_%28cropped%29.jpg/330px-Frederick_Douglass_%28circa_1879%29_%28cropped%29.jpg",
    "Frederick_Douglass",
  ],
  "Frederick the Great": [
    "wikipedia/commons/thumb/5/5d/Friedrich_der_Gro%C3%9Fe_-_Johann_Georg_Ziesenis_-_Google_Cultural_Institute_%28cropped_2%29.jpg/330px-Friedrich_der_Gro%C3%9Fe_-_Johann_Georg_Ziesenis_-_Google_Cultural_Institute_%28cropped_2%29.jpg",
    "Frederick_the_Great",
  ],
  "Frida Kahlo": [
    "wikipedia/commons/thumb/0/06/Frida_Kahlo%2C_by_Guillermo_Kahlo.jpg/330px-Frida_Kahlo%2C_by_Guillermo_Kahlo.jpg",
    "Frida_Kahlo",
  ],
  "Friedrich Nietzsche": [
    "wikipedia/commons/thumb/1/1b/Nietzsche187a.jpg/330px-Nietzsche187a.jpg",
    "Friedrich_Nietzsche",
  ],
  "Fyodor Dostoevsky": [
    "wikipedia/commons/thumb/7/78/Vasily_Perov_-_%D0%9F%D0%BE%D1%80%D1%82%D1%80%D0%B5%D1%82_%D0%A4.%D0%9C.%D0%94%D0%BE%D1%81%D1%82%D0%BE%D0%B5%D0%B2%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_-_Google_Art_Project.jpg/330px-Vasily_Perov_-_%D0%9F%D0%BE%D1%80%D1%82%D1%80%D0%B5%D1%82_%D0%A4.%D0%9C.%D0%94%D0%BE%D1%81%D1%82%D0%BE%D0%B5%D0%B2%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_-_Google_Art_Project.jpg",
    "Fyodor_Dostoevsky",
  ],
  "Gabriel García Márquez": [
    "wikipedia/commons/thumb/0/0f/Gabriel_Garcia_Marquez.jpg/330px-Gabriel_Garcia_Marquez.jpg",
    "Gabriel_García_Márquez",
  ],
  "George S. Patton": [
    "wikipedia/commons/thumb/a/a0/General_George_Patton_by_Robert_F._Cranston%2C_Lee_Elkins%2C_and_Harry_Warnecke%2C_1945%2C_color_carbro_print%2C_from_the_National_Portrait_Gallery_-_NPG-NPG_95_404Patton-000002.jpg/330px-thumbnail.jpg",
    "George_S._Patton",
  ],
  "George Washington": [
    "wikipedia/commons/thumb/b/b6/Gilbert_Stuart_Williamstown_Portrait_of_George_Washington.jpg/330px-Gilbert_Stuart_Williamstown_Portrait_of_George_Washington.jpg",
    "George_Washington",
  ],
  "George Washington Carver": [
    "wikipedia/commons/thumb/d/d0/George_Washington_Carver_c1910_-_Restoration.jpg/330px-George_Washington_Carver_c1910_-_Restoration.jpg",
    "George_Washington_Carver",
  ],
  "Georgia O'Keeffe": [
    "wikipedia/commons/thumb/a/a2/Georgia_O%27Keeffe_MET_DP230868.jpg/330px-Georgia_O%27Keeffe_MET_DP230868.jpg",
    "Georgia_O'Keeffe",
  ],
  "Giannis Antetokounmpo": [
    "wikipedia/commons/thumb/9/9c/Giannis_Antetokounmpo_%2851915153421%29_%28cropped%29.jpg/330px-Giannis_Antetokounmpo_%2851915153421%29_%28cropped%29.jpg",
    "Giannis_Antetokounmpo",
  ],
  "Grace Hopper": [
    "wikipedia/commons/thumb/9/98/Commodore_Grace_M._Hopper%2C_USN_%28covered%29_head_and_shoulders_crop.jpg/330px-Commodore_Grace_M._Hopper%2C_USN_%28covered%29_head_and_shoulders_crop.jpg",
    "Grace_Hopper",
  ],
  "Greta Thunberg": [
    "wikipedia/commons/thumb/f/f8/Greta_Thunberg_in_May_2026_%28cropped_3x4%29.jpg/330px-Greta_Thunberg_in_May_2026_%28cropped_3x4%29.jpg",
    "Greta_Thunberg",
  ],
  "Gwendolyn Brooks": [
    "wikipedia/commons/thumb/0/0a/Gwendolyn_Brooks_ACME_1950.jpg/330px-Gwendolyn_Brooks_ACME_1950.jpg",
    "Gwendolyn_Brooks",
  ],
  "Haile Selassie": [
    "wikipedia/commons/thumb/b/b9/Haile_Selassie_in_full_dress_%283x4_cropped%29.jpg/330px-Haile_Selassie_in_full_dress_%283x4_cropped%29.jpg",
    "Haile_Selassie",
  ],
  "Hannah Arendt": [
    "wikipedia/commons/thumb/c/cd/Hannah_Arendt_auf_dem_1._Kulturkritikerkongress%2C_Barbara_Niggl_Radloff%2C_FM-2019-1-5-9-16_%28cropped%29.jpg/330px-Hannah_Arendt_auf_dem_1._Kulturkritikerkongress%2C_Barbara_Niggl_Radloff%2C_FM-2019-1-5-9-16_%28cropped%29.jpg",
    "Hannah_Arendt",
  ],
  Hannibal: [
    "wikipedia/commons/thumb/b/b4/Hannibal_Barca_bust_from_Capua_photo.jpg/330px-Hannibal_Barca_bust_from_Capua_photo.jpg",
    "Hannibal",
  ],
  "Harper Lee": [
    "wikipedia/commons/thumb/b/b5/Photo_portrait_of_Harper_Lee_%28To_Kill_a_Mockingbird_dust_jacket%2C_1960%29.jpg/330px-Photo_portrait_of_Harper_Lee_%28To_Kill_a_Mockingbird_dust_jacket%2C_1960%29.jpg",
    "Harper_Lee",
  ],
  "Harriet Beecher Stowe": [
    "wikipedia/commons/thumb/7/7b/Beecher-Stowe.jpg/330px-Beecher-Stowe.jpg",
    "Harriet_Beecher_Stowe",
  ],
  "Helen Keller": [
    "wikipedia/commons/thumb/7/7b/Helen_Keller_%28circa_1904%29.jpg/330px-Helen_Keller_%28circa_1904%29.jpg",
    "Helen_Keller",
  ],
  "Henri Matisse": [
    "wikipedia/commons/thumb/7/76/Henri_Matisse%2C_1913%2C_photograph_by_Alvin_Langdon_Coburn.jpg/330px-Henri_Matisse%2C_1913%2C_photograph_by_Alvin_Langdon_Coburn.jpg",
    "Henri_Matisse",
  ],
  "Henry David Thoreau": [
    "wikipedia/commons/thumb/f/f0/Benjamin_D._Maxham_-_Henry_David_Thoreau_-_Restored.jpg/330px-Benjamin_D._Maxham_-_Henry_David_Thoreau_-_Restored.jpg",
    "Henry_David_Thoreau",
  ],
  "Henry Ford": [
    "wikipedia/commons/thumb/1/18/Henry_ford_1919.jpg/330px-Henry_ford_1919.jpg",
    "Henry_Ford",
  ],
  Heraclitus: [
    "wikipedia/commons/thumb/2/24/Heraclitus_b_4_compressed.jpg/330px-Heraclitus_b_4_compressed.jpg",
    "Heraclitus",
  ],
  "Herb Brooks": [
    "wikipedia/commons/thumb/8/87/Herb_Brooks_1983.JPG/330px-Herb_Brooks_1983.JPG",
    "Herb_Brooks",
  ],
  Hippocrates: [
    "wikipedia/commons/thumb/7/7c/Hippocrates.jpg/330px-Hippocrates.jpg",
    "Hippocrates",
  ],
  Horace: [
    "wikipedia/commons/thumb/7/77/%28contorniate_M%C3%A9daillon_Horace_Rome_%28...%29Horace_%280065-0008_btv1b11343890r_1_%28cropped%29.jpg/330px-%28contorniate_M%C3%A9daillon_Horace_Rome_%28...%29Horace_%280065-0008_btv1b11343890r_1_%28cropped%29.jpg",
    "Horace",
  ],
  "Horatio Nelson": [
    "wikipedia/commons/thumb/7/72/HoratioNelson1.jpg/330px-HoratioNelson1.jpg",
    "Horatio_Nelson,_1st_Viscount_Nelson",
  ],
  "Ibn al-Haytham": [
    "wikipedia/commons/thumb/a/a2/Ibn_al-Haytham_crop.jpg/330px-Ibn_al-Haytham_crop.jpg",
    "Ibn_al-Haytham",
  ],
  "Immanuel Kant": [
    "wikipedia/commons/thumb/7/79/Immanuel_Kant_-_Gemaelde_1.jpg/330px-Immanuel_Kant_-_Gemaelde_1.jpg",
    "Immanuel_Kant",
  ],
  "Indira Gandhi": [
    "wikipedia/commons/thumb/a/a1/Indira_Gandhi_official_portrait.png/330px-Indira_Gandhi_official_portrait.png",
    "Indira_Gandhi",
  ],
  "Isaac Newton": [
    "wikipedia/commons/thumb/f/f7/Portrait_of_Sir_Isaac_Newton%2C_1689_%28brightened%29.jpg/330px-Portrait_of_Sir_Isaac_Newton%2C_1689_%28brightened%29.jpg",
    "Isaac_Newton",
  ],
  "J. K. Rowling": [
    "wikipedia/commons/thumb/5/5d/J._K._Rowling_2010.jpg/330px-J._K._Rowling_2010.jpg",
    "J._K._Rowling",
  ],
  "J. R. R. Tolkien": [
    "wikipedia/commons/thumb/d/d4/J._R._R._Tolkien%2C_ca._1925.jpg/330px-J._R._R._Tolkien%2C_ca._1925.jpg",
    "J._R._R._Tolkien",
  ],
  "Jacinda Ardern": [
    "wikipedia/commons/thumb/b/b6/New_Zealand_Prime_Minister_Jacinda_Ardern_in_2018.jpg/330px-New_Zealand_Prime_Minister_Jacinda_Ardern_in_2018.jpg",
    "Jacinda_Ardern",
  ],
  "Jack Ma": [
    "wikipedia/commons/thumb/6/6d/20th_Anniversary_Schwab_Foundation_Gala_Dinner_%2844887783681%29_%28cropped%29.jpg/330px-20th_Anniversary_Schwab_Foundation_Gala_Dinner_%2844887783681%29_%28cropped%29.jpg",
    "Jack_Ma",
  ],
  "Jackie Chan": [
    "wikipedia/commons/thumb/3/34/Jackie_Chan_%283x4_cropped%29.jpg/330px-Jackie_Chan_%283x4_cropped%29.jpg",
    "Jackie_Chan",
  ],
  "Jackie Robinson": [
    "wikipedia/commons/thumb/b/bd/Jackie_Robinson%2C_NPG_97_135.jpg/330px-Jackie_Robinson%2C_NPG_97_135.jpg",
    "Jackie_Robinson",
  ],
  "James Baldwin": [
    "wikipedia/commons/thumb/f/f3/James_Baldwin_37_Allan_Warren_%28cropped%29.jpg/330px-James_Baldwin_37_Allan_Warren_%28cropped%29.jpg",
    "James_Baldwin",
  ],
  "James Dyson": [
    "wikipedia/commons/thumb/6/67/Sir_James_Dyson_CBE_FREng_FRS.jpg/330px-Sir_James_Dyson_CBE_FREng_FRS.jpg",
    "James_Dyson",
  ],
  "Jane Austen": [
    "wikipedia/commons/thumb/c/cc/CassandraAusten-JaneAusten%28c.1810%29_hires.jpg/330px-CassandraAusten-JaneAusten%28c.1810%29_hires.jpg",
    "Jane_Austen",
  ],
  "Jane Goodall": [
    "wikipedia/commons/thumb/9/98/Deputy_Secretary_Higginbottom_Poses_for_a_Photo_With_Dr._Jane_Goodall_and_the_State_Department%27s_Global_Health_Diplomacy_Director_Jordan_in_Washington_%2822365513310%29_%282%29_%28cropped_2%29.jpg/330px-thumbnail.jpg",
    "Jane_Goodall",
  ],
  "Jean-Jacques Rousseau": [
    "wikipedia/commons/thumb/4/4c/Maurice_Quentin_de_La_Tour_-_Portrait_of_Jean-Jacques_Rousseau_-_adjusted.jpg/330px-Maurice_Quentin_de_La_Tour_-_Portrait_of_Jean-Jacques_Rousseau_-_adjusted.jpg",
    "Jean-Jacques_Rousseau",
  ],
  "Jeff Bezos": [
    "wikipedia/commons/thumb/f/fc/260202-D-PM193-2205_SECWAR_Arsenal_of_Freedom_Tour_-_Florida_%283x4_cropped_on_Bezos_and_rotated%29.jpg/330px-260202-D-PM193-2205_SECWAR_Arsenal_of_Freedom_Tour_-_Florida_%283x4_cropped_on_Bezos_and_rotated%29.jpg",
    "Jeff_Bezos",
  ],
  "Jesse Owens": [
    "wikipedia/commons/thumb/1/19/Jesse_Owens_1936.jpg/330px-Jesse_Owens_1936.jpg",
    "Jesse_Owens",
  ],
  "Jesus of Nazareth": [
    "wikipedia/commons/thumb/3/3b/Spas_vsederzhitel_sinay_%28cropped1%29.jpg/330px-Spas_vsederzhitel_sinay_%28cropped1%29.jpg",
    "Jesus",
  ],
  "Jim Carrey": [
    "wikipedia/commons/thumb/e/ed/Jim_Carrey_2020_cropped.jpg/330px-Jim_Carrey_2020_cropped.jpg",
    "Jim_Carrey",
  ],
  "Jim Valvano": [
    "wikipedia/commons/thumb/2/28/Jim_Valvano%2C_Duke_Chronicle_1982-11-30.jpg/330px-Jim_Valvano%2C_Duke_Chronicle_1982-11-30.jpg",
    "Jim_Valvano",
  ],
  "Jimi Hendrix": [
    "wikipedia/commons/thumb/a/aa/Jimi_Hendrix_%281967%29_%28cropped%29.jpg/330px-Jimi_Hendrix_%281967%29_%28cropped%29.jpg",
    "Jimi_Hendrix",
  ],
  "Joan of Arc": [
    "wikipedia/commons/thumb/c/c3/Joan_of_Arc_miniature_graded.jpg/330px-Joan_of_Arc_miniature_graded.jpg",
    "Joan_of_Arc",
  ],
  "Johann Sebastian Bach": [
    "wikipedia/commons/thumb/6/6a/Johann_Sebastian_Bach.jpg/330px-Johann_Sebastian_Bach.jpg",
    "Johann_Sebastian_Bach",
  ],
  "Johann Wolfgang von Goethe": [
    "wikipedia/commons/thumb/0/0e/Goethe_%28Stieler_1828%29.jpg/330px-Goethe_%28Stieler_1828%29.jpg",
    "Johann_Wolfgang_von_Goethe",
  ],
  "John F. Kennedy": [
    "wikipedia/commons/thumb/c/c3/John_F._Kennedy%2C_White_House_color_photo_portrait.jpg/330px-John_F._Kennedy%2C_White_House_color_photo_portrait.jpg",
    "John_F._Kennedy",
  ],
  "John Lennon": [
    "wikipedia/commons/thumb/8/85/John_Lennon_%22Walls_and_Bridges%22_1974_press_photo_2_%28color%29_%28cropped%29.jpg/330px-John_Lennon_%22Walls_and_Bridges%22_1974_press_photo_2_%28color%29_%28cropped%29.jpg",
    "John_Lennon",
  ],
  "John Steinbeck": [
    "wikipedia/commons/thumb/d/d7/John_Steinbeck_1939_%28cropped%29.jpg/330px-John_Steinbeck_1939_%28cropped%29.jpg",
    "John_Steinbeck",
  ],
  "John Stuart Mill": [
    "wikipedia/commons/thumb/9/99/John_Stuart_Mill_by_London_Stereoscopic_Company%2C_c1870.jpg/330px-John_Stuart_Mill_by_London_Stereoscopic_Company%2C_c1870.jpg",
    "John_Stuart_Mill",
  ],
  "John Wooden": [
    "wikipedia/commons/thumb/f/f2/John_Wooden.JPG/330px-John_Wooden.JPG",
    "John_Wooden",
  ],
  "Jonas Salk": [
    "wikipedia/commons/thumb/5/59/Jonas_Salk_candid.jpg/330px-Jonas_Salk_candid.jpg",
    "Jonas_Salk",
  ],
  "Julius Caesar": [
    "wikipedia/commons/thumb/6/62/Retrato_de_Julio_C%C3%A9sar_%2826724093101%29_%28cropped%29.jpg/330px-Retrato_de_Julio_C%C3%A9sar_%2826724093101%29_%28cropped%29.jpg",
    "Julius_Caesar",
  ],
  "Kahlil Gibran": [
    "wikipedia/commons/3/34/Kahlil_Gibran_1913.jpg",
    "Kahlil_Gibran",
  ],
  "Kareem Abdul-Jabbar": [
    "wikipedia/commons/thumb/a/a0/Kareem_Abdul-Jabbar_May_2014.jpg/330px-Kareem_Abdul-Jabbar_May_2014.jpg",
    "Kareem_Abdul-Jabbar",
  ],
  "Katherine Johnson": [
    "wikipedia/commons/thumb/6/6d/Katherine_Johnson_1983.jpg/330px-Katherine_Johnson_1983.jpg",
    "Katherine_Johnson",
  ],
  "King Solomon": [
    "wikipedia/commons/thumb/6/65/Simeon_Solomon%2C_King_Solomon%2C_1872_or_1874%2C_NGA_76152_%28cropped%29.jpg/330px-Simeon_Solomon%2C_King_Solomon%2C_1872_or_1874%2C_NGA_76152_%28cropped%29.jpg",
    "Solomon",
  ],
  "Kobe Bryant": [
    "wikipedia/commons/thumb/3/36/Kobe_Bryant_Dec_2014.jpg/330px-Kobe_Bryant_Dec_2014.jpg",
    "Kobe_Bryant",
  ],
  "Kurt Vonnegut": [
    "wikipedia/commons/thumb/8/89/Kurt_Vonnegut_by_Bernard_Gotfryd_%281965%29.jpg/330px-Kurt_Vonnegut_by_Bernard_Gotfryd_%281965%29.jpg",
    "Kurt_Vonnegut",
  ],
  "L. M. Montgomery": [
    "wikipedia/commons/thumb/1/1d/LMM_signed_photo.jpg/330px-LMM_signed_photo.jpg",
    "Lucy_Maud_Montgomery",
  ],
  "Lady Gaga": [
    "wikipedia/commons/thumb/0/0e/Lady_Gaga_at_Joe_Biden%27s_inauguration_%28cropped_5%29.jpg/330px-Lady_Gaga_at_Joe_Biden%27s_inauguration_%28cropped_5%29.jpg",
    "Lady_Gaga",
  ],
  "Langston Hughes": [
    "wikipedia/commons/thumb/0/08/Langston_Hughes_by_Carl_Van_Vechten_Trim.jpg/330px-Langston_Hughes_by_Carl_Van_Vechten_Trim.jpg",
    "Langston_Hughes",
  ],
  "Lao Tzu": [
    "wikipedia/commons/thumb/9/91/Laozi_%28Chinese_characters%29.svg/330px-Laozi_%28Chinese_characters%29.svg.png",
    "Laozi",
  ],
  "LeBron James": [
    "wikipedia/commons/thumb/7/7a/LeBron_James_%2851959977144%29_%28cropped2%29.jpg/330px-LeBron_James_%2851959977144%29_%28cropped2%29.jpg",
    "LeBron_James",
  ],
  "Leo Tolstoy": [
    "wikipedia/commons/thumb/b/be/Leo_Tolstoy_1908_Portrait_%283x4_cropped%29.jpg/330px-Leo_Tolstoy_1908_Portrait_%283x4_cropped%29.jpg",
    "Leo_Tolstoy",
  ],
  "Leonard Cohen": [
    "wikipedia/commons/thumb/b/b4/Leonard_Cohen%2C_1988_01.jpg/330px-Leonard_Cohen%2C_1988_01.jpg",
    "Leonard_Cohen",
  ],
  "Leonardo da Vinci": [
    "wikipedia/commons/thumb/1/16/Francesco_Melzi_-_Portrait_of_Leonardo_%28colour_correction%29.png/330px-Francesco_Melzi_-_Portrait_of_Leonardo_%28colour_correction%29.png",
    "Leonardo_da_Vinci",
  ],
  "Linus Pauling": [
    "wikipedia/commons/thumb/5/53/Linus_Pauling_in_the_1940s.jpg/330px-Linus_Pauling_in_the_1940s.jpg",
    "Linus_Pauling",
  ],
  "Lionel Messi": [
    "wikipedia/commons/thumb/c/c8/Leo_Messi_Argentina_v_Egypt_7_July_2026-1.jpg/330px-Leo_Messi_Argentina_v_Egypt_7_July_2026-1.jpg",
    "Lionel_Messi",
  ],
  "Lou Holtz": [
    "wikipedia/commons/thumb/d/de/Dean_Martin_Day_Parade-_Philbin_and_Holtz_Presiding_%28cropped%29.jpg/330px-Dean_Martin_Day_Parade-_Philbin_and_Holtz_Presiding_%28cropped%29.jpg",
    "Lou_Holtz",
  ],
  "Louis Pasteur": [
    "wikipedia/commons/thumb/a/a6/Louis_Pasteur%2C_foto_av_Paul_Nadar%2C_Crisco_edit.jpg/330px-Louis_Pasteur%2C_foto_av_Paul_Nadar%2C_Crisco_edit.jpg",
    "Louis_Pasteur",
  ],
  "Louis Riel": [
    "wikipedia/commons/thumb/2/21/Louis_Riel.jpg/330px-Louis_Riel.jpg",
    "Louis_Riel",
  ],
  "Louisa May Alcott": [
    "wikipedia/commons/thumb/8/82/Louisa_May_Alcott%2C_c._1870_-_Warren%27s_Portraits%2C_Boston.jpg/330px-Louisa_May_Alcott%2C_c._1870_-_Warren%27s_Portraits%2C_Boston.jpg",
    "Louisa_May_Alcott",
  ],
  "Ludwig van Beethoven": [
    "wikipedia/commons/thumb/6/6e/Joseph_Karl_Stieler%27s_Beethoven_mit_dem_Manuskript_der_Missa_solemnis.jpg/330px-Joseph_Karl_Stieler%27s_Beethoven_mit_dem_Manuskript_der_Missa_solemnis.jpg",
    "Ludwig_van_Beethoven",
  ],
  "Lupita Nyong'o": [
    "wikipedia/commons/thumb/c/c4/LupitaNyongo-byPhilipRomano3.jpg/330px-LupitaNyongo-byPhilipRomano3.jpg",
    "Lupita_Nyong'o",
  ],
  "Madam C. J. Walker": [
    "wikipedia/commons/thumb/d/dc/Madam_C._J._Walker_by_Addison_N._Scurlock.jpg/330px-Madam_C._J._Walker_by_Addison_N._Scurlock.jpg",
    "Madam_C._J._Walker",
  ],
  "Mae Jemison": [
    "wikipedia/commons/thumb/5/55/Mae_Carol_Jemison.jpg/330px-Mae_Carol_Jemison.jpg",
    "Mae_Jemison",
  ],
  "Magic Johnson": [
    "wikipedia/commons/thumb/2/29/Magic_Johnson_at_SXSW_2022_%2851958828669%29_%28cropped%29.jpg/330px-Magic_Johnson_at_SXSW_2022_%2851958828669%29_%28cropped%29.jpg",
    "Magic_Johnson",
  ],
  "Mahatma Gandhi": [
    "wikipedia/commons/thumb/7/7a/Mahatma-Gandhi%2C_studio%2C_1931.jpg/330px-Mahatma-Gandhi%2C_studio%2C_1931.jpg",
    "Mahatma_Gandhi",
  ],
  "Malala Yousafzai": [
    "wikipedia/commons/thumb/0/03/Malala_Yousafzai_2023_portrait_2x3.jpg/330px-Malala_Yousafzai_2023_portrait_2x3.jpg",
    "Malala_Yousafzai",
  ],
  "Malcolm X": [
    "wikipedia/commons/thumb/3/33/Malcolm_X_1964_press_photo_%28cropped%29_%28lighting_diff%29.jpg/330px-Malcolm_X_1964_press_photo_%28cropped%29_%28lighting_diff%29.jpg",
    "Malcolm_X",
  ],
  "Marcus Aurelius": [
    "wikipedia/commons/thumb/e/ec/MSR-ra-61-b-1-DM.jpg/330px-MSR-ra-61-b-1-DM.jpg",
    "Marcus_Aurelius",
  ],
  "Marcus Garvey": [
    "wikipedia/commons/thumb/5/5d/Marcus_Garvey%2C_%22Provisional_President_of_Africa%22%2C_by_the_Keystone_View_Company.jpg/330px-Marcus_Garvey%2C_%22Provisional_President_of_Africa%22%2C_by_the_Keystone_View_Company.jpg",
    "Marcus_Garvey",
  ],
  "Margaret Atwood": [
    "wikipedia/commons/thumb/2/2c/Margaret_Atwood_%283x4_cropped%29.jpg/330px-Margaret_Atwood_%283x4_cropped%29.jpg",
    "Margaret_Atwood",
  ],
  "Margaret Thatcher": [
    "wikipedia/commons/thumb/3/3d/Margaret_Thatcher_stock_portrait_%28cropped%29.jpg/330px-Margaret_Thatcher_stock_portrait_%28cropped%29.jpg",
    "Margaret_Thatcher",
  ],
  "Marie Curie": [
    "wikipedia/commons/thumb/c/c8/Marie_Curie_c._1920s.jpg/330px-Marie_Curie_c._1920s.jpg",
    "Marie_Curie",
  ],
  "Mark Twain": [
    "wikipedia/commons/thumb/7/7a/Mark_Twain_by_AF_Bradley_%28cropped_2%29.jpg/330px-Mark_Twain_by_AF_Bradley_%28cropped_2%29.jpg",
    "Mark_Twain",
  ],
  "Martin Luther King Jr.": [
    "wikipedia/commons/thumb/c/ce/Martin_Luther_King%2C_Jr._and_Lyndon_Johnson_%28cropped%29.jpg/330px-Martin_Luther_King%2C_Jr._and_Lyndon_Johnson_%28cropped%29.jpg",
    "Martin_Luther_King_Jr.",
  ],
  "Martin Scorsese": [
    "wikipedia/commons/thumb/5/54/Martin_Scorsese-68749.jpg/330px-Martin_Scorsese-68749.jpg",
    "Martin_Scorsese",
  ],
  "Martina Navratilova": [
    "wikipedia/commons/thumb/5/52/25th_Laureus_World_Sports_Awards_-_Red_Carpet_-_Martina_Navratilova_-_240422_183713_%28cropped%29.jpg/330px-25th_Laureus_World_Sports_Awards_-_Red_Carpet_-_Martina_Navratilova_-_240422_183713_%28cropped%29.jpg",
    "Martina_Navratilova",
  ],
  "Mary Oliver": ["wikipedia/en/4/4d/Mary_Oliver.jpg", "Mary_Oliver"],
  "Maya Angelou": [
    "wikipedia/commons/thumb/4/4f/Angelou_at_Clinton_inauguration_%28cropped_2%29.jpg/330px-Angelou_at_Clinton_inauguration_%28cropped_2%29.jpg",
    "Maya_Angelou",
  ],
  Mencius: [
    "wikipedia/commons/thumb/7/7d/Half_Portraits_of_the_Great_Sage_and_Virtuous_Men_of_Old_-_Meng_Ke_%28%E5%AD%9F%E8%BB%BB%29.jpg/330px-Half_Portraits_of_the_Great_Sage_and_Virtuous_Men_of_Old_-_Meng_Ke_%28%E5%AD%9F%E8%BB%BB%29.jpg",
    "Mencius",
  ],
  "Mia Hamm": [
    "wikipedia/commons/3/3e/Mia_Hamm_corner_%28cropped%29.jpg",
    "Mia_Hamm",
  ],
  "Michael Faraday": [
    "wikipedia/commons/thumb/7/7e/Michael_Faraday_sitting_crop.jpg/330px-Michael_Faraday_sitting_crop.jpg",
    "Michael_Faraday",
  ],
  "Michael Jordan": [
    "wikipedia/commons/thumb/a/ae/Michael_Jordan_in_2014.jpg/330px-Michael_Jordan_in_2014.jpg",
    "Michael_Jordan",
  ],
  "Michael Phelps": [
    "wikipedia/commons/thumb/c/c7/Michael_Phelps_Rio_Olympics_2016.jpg/330px-Michael_Phelps_Rio_Olympics_2016.jpg",
    "Michael_Phelps",
  ],
  "Michelle Obama": [
    "wikipedia/commons/thumb/4/4b/Michelle_Obama_2013_official_portrait.jpg/330px-Michelle_Obama_2013_official_portrait.jpg",
    "Michelle_Obama",
  ],
  "Mike Krzyzewski": [
    "wikipedia/commons/thumb/4/45/Mike_Krzyzewski_in_2011_%28cropped%29.jpg/330px-Mike_Krzyzewski_in_2011_%28cropped%29.jpg",
    "Mike_Krzyzewski",
  ],
  "Miles Davis": [
    "wikipedia/commons/thumb/2/24/Miles_Davis_by_Palumbo_cropped.jpg/330px-Miles_Davis_by_Palumbo_cropped.jpg",
    "Miles_Davis",
  ],
  "Miyamoto Musashi": [
    "wikipedia/commons/thumb/2/2d/Portrait_of_Miyamoto_Musashi_%28detail%29.webp/330px-Portrait_of_Miyamoto_Musashi_%28detail%29.webp",
    "Miyamoto_Musashi",
  ],
  "Muhammad Ali": [
    "wikipedia/commons/thumb/8/89/Muhammad_Ali_NYWTS.jpg/330px-Muhammad_Ali_NYWTS.jpg",
    "Muhammad_Ali",
  ],
  "Nadia Comăneci": [
    "wikipedia/commons/thumb/8/87/Nadia_Com%C4%83neci_at_Sports_Festival_2026.jpg/330px-Nadia_Com%C4%83neci_at_Sports_Festival_2026.jpg",
    "Nadia_Comăneci",
  ],
  "Naguib Mahfouz": [
    "wikipedia/commons/thumb/5/57/Naguib_Mahfouz_HR.jpg/330px-Naguib_Mahfouz_HR.jpg",
    "Naguib_Mahfouz",
  ],
  "Napoleon Bonaparte": [
    "wikipedia/commons/thumb/5/50/Jacques-Louis_David_-_The_Emperor_Napoleon_in_His_Study_at_the_Tuileries_-_Google_Art_Project.jpg/330px-Jacques-Louis_David_-_The_Emperor_Napoleon_in_His_Study_at_the_Tuileries_-_Google_Art_Project.jpg",
    "Napoleon",
  ],
  "Neil Armstrong": [
    "wikipedia/commons/thumb/0/0d/Neil_Armstrong_pose.jpg/330px-Neil_Armstrong_pose.jpg",
    "Neil_Armstrong",
  ],
  "Neil Gaiman": [
    "wikipedia/commons/thumb/b/bc/Kyle-cassidy-neil-gaiman-April-2013.jpg/330px-Kyle-cassidy-neil-gaiman-April-2013.jpg",
    "Neil_Gaiman",
  ],
  "Nelson Mandela": [
    "wikipedia/commons/thumb/0/02/Nelson_Mandela_1994.jpg/330px-Nelson_Mandela_1994.jpg",
    "Nelson_Mandela",
  ],
  "Niels Bohr": [
    "wikipedia/commons/thumb/6/6d/Niels_Bohr.jpg/330px-Niels_Bohr.jpg",
    "Niels_Bohr",
  ],
  "Nina Simone": [
    "wikipedia/commons/thumb/8/89/Nina_Simone_-1969.jpg/330px-Nina_Simone_-1969.jpg",
    "Nina_Simone",
  ],
  "Octavia E. Butler": [
    "wikipedia/commons/thumb/9/99/Butler_signing.jpg/330px-Butler_signing.jpg",
    "Octavia_E._Butler",
  ],
  "Oprah Winfrey": [
    "wikipedia/commons/thumb/e/e0/Oprah_Winfrey_2016.jpg/330px-Oprah_Winfrey_2016.jpg",
    "Oprah_Winfrey",
  ],
  "Oscar Wilde": [
    "wikipedia/commons/thumb/a/a2/Oscar_Wilde_by_Napoleon_Sarony._Three-quarter-length_photograph%2C_seated_%28cropped%29.jpg/330px-Oscar_Wilde_by_Napoleon_Sarony._Three-quarter-length_photograph%2C_seated_%28cropped%29.jpg",
    "Oscar_Wilde",
  ],
  Ovid: [
    "wikipedia/commons/thumb/c/ca/Ovid_by_an_anonymous_sculptor.jpg/330px-Ovid_by_an_anonymous_sculptor.jpg",
    "Ovid",
  ],
  "Pablo Picasso": [
    "wikipedia/commons/9/98/Pablo_picasso_1.jpg",
    "Pablo_Picasso",
  ],
  "Pat Riley": [
    "wikipedia/commons/thumb/7/79/Pat_Riley_speaks_at_Eglin_Air_Force_Base_%28cropped%29.jpg/330px-Pat_Riley_speaks_at_Eglin_Air_Force_Base_%28cropped%29.jpg",
    "Pat_Riley",
  ],
  "Paul Graham": [
    "wikipedia/commons/e/e3/Paulgraham_240x320.jpg",
    "Paul_Graham_(programmer)",
  ],
  "Paulo Coelho": [
    "wikipedia/commons/thumb/0/02/Paulo_Coelho%2C_June_2024.jpg/330px-Paulo_Coelho%2C_June_2024.jpg",
    "Paulo_Coelho",
  ],
  Pelé: [
    "wikipedia/commons/thumb/5/5e/Pele_con_brasil_%28cropped%29.jpg/330px-Pele_con_brasil_%28cropped%29.jpg",
    "Pelé",
  ],
  Pericles: [
    "wikipedia/commons/thumb/4/4b/Pericles_Pio-Clementino_Inv269_n2.jpg/330px-Pericles_Pio-Clementino_Inv269_n2.jpg",
    "Pericles",
  ],
  "Peter Drucker": [
    "wikipedia/commons/thumb/e/ea/Drucker5789.jpg/330px-Drucker5789.jpg",
    "Peter_Drucker",
  ],
  "Phil Jackson": [
    "wikipedia/commons/thumb/5/5a/Phil_Jackson_3_cropped.jpg/330px-Phil_Jackson_3_cropped.jpg",
    "Phil_Jackson",
  ],
  "Phil Knight": [
    "wikipedia/commons/3/30/Phil_Knight_at_White_House_event_1996_%28cropped%29.png",
    "Phil_Knight",
  ],
  Plato: [
    "wikipedia/commons/thumb/2/21/Plato_Silanion_Musei_Capitolini_MC1377.png/330px-Plato_Silanion_Musei_Capitolini_MC1377.png",
    "Plato",
  ],
  Plutarch: [
    "wikipedia/commons/thumb/d/dc/Portrait_of_a_philosopher%2C_maybe_Plutarch%2C_2nd_century_BC%2C_AM_Delphi%2C_0135.jpg/330px-Portrait_of_a_philosopher%2C_maybe_Plutarch%2C_2nd_century_BC%2C_AM_Delphi%2C_0135.jpg",
    "Plutarch",
  ],
  "Pope Francis": [
    "wikipedia/commons/thumb/8/8b/Pope_Francis_Korea_Haemi_Castle_19_%284x5_cropped%29.jpg/330px-Pope_Francis_Korea_Haemi_Castle_19_%284x5_cropped%29.jpg",
    "Pope_Francis",
  ],
  "Pyotr Ilyich Tchaikovsky": [
    "wikipedia/commons/thumb/2/20/Tchaikovsky_by_Reutlinger_%28cropped%29.jpg/330px-Tchaikovsky_by_Reutlinger_%28cropped%29.jpg",
    "Pyotr_Ilyich_Tchaikovsky",
  ],
  "Queen Victoria": [
    "wikipedia/commons/thumb/e/e3/Queen_Victoria_by_Bassano.jpg/330px-Queen_Victoria_by_Bassano.jpg",
    "Queen_Victoria",
  ],
  "Quincy Jones": [
    "wikipedia/commons/thumb/8/81/Quincy_jones_1980_%28cropped%29.jpg/330px-Quincy_jones_1980_%28cropped%29.jpg",
    "Quincy_Jones",
  ],
  RM: [
    "wikipedia/commons/thumb/5/56/RM_at_W_Korea_Love_Your_W%2C_November_2023.jpg/330px-RM_at_W_Korea_Love_Your_W%2C_November_2023.jpg",
    "RM_(musician)",
  ],
  "Rabindranath Tagore": [
    "wikipedia/commons/thumb/6/62/1926_Rabindrath_Tagore.jpg/330px-1926_Rabindrath_Tagore.jpg",
    "Rabindranath_Tagore",
  ],
  "Rachel Carson": [
    "wikipedia/commons/thumb/f/f4/Rachel-Carson.jpg/330px-Rachel-Carson.jpg",
    "Rachel_Carson",
  ],
  "Rainer Maria Rilke": [
    "wikipedia/commons/thumb/5/5d/Rainer_Maria_Rilke_1900.jpg/330px-Rainer_Maria_Rilke_1900.jpg",
    "Rainer_Maria_Rilke",
  ],
  "Ralph Waldo Emerson": [
    "wikipedia/commons/thumb/4/4b/Ralph_Waldo_Emerson_by_Josiah_Johnson_Hawes_1857.jpg/330px-Ralph_Waldo_Emerson_by_Josiah_Johnson_Hawes_1857.jpg",
    "Ralph_Waldo_Emerson",
  ],
  "Ratan Tata": [
    "wikipedia/commons/thumb/1/18/Shri_Ratan_Naval_Tata.jpg/330px-Shri_Ratan_Naval_Tata.jpg",
    "Ratan_Tata",
  ],
  "Ray Bradbury": [
    "wikipedia/commons/thumb/6/69/Ray_Bradbury_%281975%29_-cropped-.jpg/330px-Ray_Bradbury_%281975%29_-cropped-.jpg",
    "Ray_Bradbury",
  ],
  "Reid Hoffman": [
    "wikipedia/commons/thumb/8/8e/2022_Reid_Hoffman_%28cropped%29.jpg/330px-2022_Reid_Hoffman_%28cropped%29.jpg",
    "Reid_Hoffman",
  ],
  "René Descartes": [
    "wikipedia/commons/thumb/7/73/Frans_Hals_-_Portret_van_Ren%C3%A9_Descartes.jpg/330px-Frans_Hals_-_Portret_van_Ren%C3%A9_Descartes.jpg",
    "René_Descartes",
  ],
  "Richard Feynman": [
    "wikipedia/en/thumb/4/42/Richard_Feynman_Nobel.jpg/330px-Richard_Feynman_Nobel.jpg",
    "Richard_Feynman",
  ],
  "Robert Frost": [
    "wikipedia/commons/thumb/e/e4/Robert_Frost_NYWTS_4.jpg/330px-Robert_Frost_NYWTS_4.jpg",
    "Robert_Frost",
  ],
  "Roger Federer": [
    "wikipedia/commons/thumb/1/11/Roger_Federer_2015_%28cropped%29.jpg/330px-Roger_Federer_2015_%28cropped%29.jpg",
    "Roger_Federer",
  ],
  "Rosa Parks": [
    "wikipedia/commons/thumb/b/b1/Rosa_Parks%2C_November_1956_%28cropped%29.jpg/330px-Rosa_Parks%2C_November_1956_%28cropped%29.jpg",
    "Rosa_Parks",
  ],
  "Rosalind Franklin": [
    "wikipedia/commons/thumb/f/fd/Rosalind_Franklin_%28retouched%29.jpg/330px-Rosalind_Franklin_%28retouched%29.jpg",
    "Rosalind_Franklin",
  ],
  "Ruth Bader Ginsburg": [
    "wikipedia/commons/thumb/7/76/Ruth_Bader_Ginsburg_2016_portrait.jpg/330px-Ruth_Bader_Ginsburg_2016_portrait.jpg",
    "Ruth_Bader_Ginsburg",
  ],
  "Sachin Tendulkar": [
    "wikipedia/commons/thumb/3/3e/The_cricket_legend_Sachin_Tendulkar_at_the_Oval_Maidan_in_Mumbai_During_the_Duke_and_Duchess_of_Cambridge_Visit%2826271019082%29.jpg/330px-The_cricket_legend_Sachin_Tendulkar_at_the_Oval_Maidan_in_Mumbai_During_the_Duke_and_Duchess_of_Cambridge_Visit%2826271019082%29.jpg",
    "Sachin_Tendulkar",
  ],
  "Salvador Dalí": [
    "wikipedia/commons/thumb/2/24/Salvador_Dal%C3%AD_1939.jpg/330px-Salvador_Dal%C3%AD_1939.jpg",
    "Salvador_Dalí",
  ],
  "Samuel Beckett": [
    "wikipedia/commons/thumb/8/88/Samuel_Beckett%2C_Pic%2C_1_%28cropped%29.jpg/330px-Samuel_Beckett%2C_Pic%2C_1_%28cropped%29.jpg",
    "Samuel_Beckett",
  ],
  "Sara Blakely": [
    "wikipedia/commons/thumb/f/fc/Sara_Blakely.jpg/330px-Sara_Blakely.jpg",
    "Sara_Blakely",
  ],
  "Satchel Paige": [
    "wikipedia/commons/thumb/5/59/Satchel_Paige_seated_next_to_bleachers_%281%29.jpg/330px-Satchel_Paige_seated_next_to_bleachers_%281%29.jpg",
    "Satchel_Paige",
  ],
  "Satya Nadella": [
    "wikipedia/commons/thumb/7/78/MS-Exec-Nadella-Satya-2017-08-31-22_%28cropped%29.jpg/330px-MS-Exec-Nadella-Satya-2017-08-31-22_%28cropped%29.jpg",
    "Satya_Nadella",
  ],
  Seneca: [
    "wikipedia/commons/thumb/4/44/Duble_herma_of_Socrates_and_Seneca_Antikensammlung_Berlin_07.jpg/330px-Duble_herma_of_Socrates_and_Seneca_Antikensammlung_Berlin_07.jpg",
    "Seneca_the_Younger",
  ],
  "Serena Williams": [
    "wikipedia/commons/thumb/9/98/Serena-Smiling-2020.png/330px-Serena-Smiling-2020.png",
    "Serena_Williams",
  ],
  "Sheryl Sandberg": [
    "wikipedia/commons/thumb/6/61/Sheryl_Sandberg_WEF_2013_%28crop_by_James_Tamim%29.jpg/330px-Sheryl_Sandberg_WEF_2013_%28crop_by_James_Tamim%29.jpg",
    "Sheryl_Sandberg",
  ],
  "Shirley Chisholm": [
    "wikipedia/commons/thumb/1/10/Shirley_Chisholm.jpg/330px-Shirley_Chisholm.jpg",
    "Shirley_Chisholm",
  ],
  "Shonda Rhimes": [
    "wikipedia/commons/thumb/5/51/ShondaRhimes-byPhilipRomano2.jpg/330px-ShondaRhimes-byPhilipRomano2.jpg",
    "Shonda_Rhimes",
  ],
  "Simone Biles": [
    "wikipedia/commons/thumb/f/f6/Simone_Biles_National_Team_2024.jpg/330px-Simone_Biles_National_Team_2024.jpg",
    "Simone_Biles",
  ],
  "Simone Weil": [
    "wikipedia/commons/thumb/f/f1/Simone_Weil_1943.jpg/330px-Simone_Weil_1943.jpg",
    "Simone_Weil",
  ],
  "Simone de Beauvoir": [
    "wikipedia/commons/thumb/5/55/Simone_De_Beauvoir_%28cropped%29.jpg/330px-Simone_De_Beauvoir_%28cropped%29.jpg",
    "Simone_de_Beauvoir",
  ],
  "Sitting Bull": [
    "wikipedia/commons/thumb/3/3f/Sitting_Bull_by_D_F_Barry_ca_1883_Dakota_Territory.jpg/330px-Sitting_Bull_by_D_F_Barry_ca_1883_Dakota_Territory.jpg",
    "Sitting_Bull",
  ],
  Socrates: [
    "wikipedia/commons/thumb/a/a4/Socrates_Louvre.jpg/330px-Socrates_Louvre.jpg",
    "Socrates",
  ],
  "Soichiro Honda": [
    "wikipedia/commons/thumb/b/bb/Honda_Souichiro_zaikai_1964.jpg/330px-Honda_Souichiro_zaikai_1964.jpg",
    "Soichiro_Honda",
  ],
  "Stephen Curry": [
    "wikipedia/commons/thumb/5/52/Stephen_Curry%2C_Olympic_Games_2024_%28cropped%29.jpg/330px-Stephen_Curry%2C_Olympic_Games_2024_%28cropped%29.jpg",
    "Stephen_Curry",
  ],
  "Stephen Hawking": [
    "wikipedia/commons/e/eb/Stephen_Hawking.StarChild.jpg",
    "Stephen_Hawking",
  ],
  "Steve Jobs": [
    "wikipedia/commons/thumb/a/ae/Steve_Jobs_Headshot_2010_%28cropped_6%29.jpg/330px-Steve_Jobs_Headshot_2010_%28cropped_6%29.jpg",
    "Steve_Jobs",
  ],
  "Stevie Wonder": [
    "wikipedia/commons/thumb/b/b2/SWonderBSTHyde060719-72_%28cropped%29.jpg/330px-SWonderBSTHyde060719-72_%28cropped%29.jpg",
    "Stevie_Wonder",
  ],
  "Sun Tzu": [
    "wikipedia/commons/c/cf/%E5%90%B4%E5%8F%B8%E9%A9%AC%E5%AD%99%E6%AD%A6.jpg",
    "Sun_Tzu",
  ],
  "Susan B. Anthony": [
    "wikipedia/commons/thumb/2/28/SB_Anthony_from_RoRaWW.jpg/330px-SB_Anthony_from_RoRaWW.jpg",
    "Susan_B._Anthony",
  ],
  "Swami Vivekananda": [
    "wikipedia/commons/thumb/0/0b/Swami_Vivekananda-1893-09-signed.jpg/330px-Swami_Vivekananda-1893-09-signed.jpg",
    "Swami_Vivekananda",
  ],
  "Søren Kierkegaard": [
    "wikipedia/commons/thumb/d/d4/S%C3%B8ren_Kierkegaard_%281813-1855%29_-_%28cropped%29.jpg/330px-S%C3%B8ren_Kierkegaard_%281813-1855%29_-_%28cropped%29.jpg",
    "Søren_Kierkegaard",
  ],
  "Terry Fox": [
    "wikipedia/commons/thumb/2/2c/TerryFoxToronto19800712.JPG/330px-TerryFoxToronto19800712.JPG",
    "Terry_Fox",
  ],
  "The 14th Dalai Lama": [
    "wikipedia/commons/thumb/1/13/Tenzin_Gyatso_-_Trento_2013_01.JPG/330px-Tenzin_Gyatso_-_Trento_2013_01.JPG",
    "14th_Dalai_Lama",
  ],
  "The Buddha": [
    "wikipedia/commons/thumb/f/ff/Buddha_in_Sarnath_Museum_%28Dhammajak_Mutra%29.jpg/330px-Buddha_in_Sarnath_Museum_%28Dhammajak_Mutra%29.jpg",
    "The_Buddha",
  ],
  "Theodore Roosevelt": [
    "wikipedia/commons/thumb/2/2b/Theodore_Roosevelt_by_the_Pach_Bros_%284x5_cropped%29_%283%29.jpg/330px-Theodore_Roosevelt_by_the_Pach_Bros_%284x5_cropped%29_%283%29.jpg",
    "Theodore_Roosevelt",
  ],
  "Thich Nhat Hanh": [
    "wikipedia/commons/thumb/1/1b/Thich_Nhat_Hanh_12_%28cropped%29.jpg/330px-Thich_Nhat_Hanh_12_%28cropped%29.jpg",
    "Thích_Nhất_Hạnh",
  ],
  "Thomas Edison": [
    "wikipedia/commons/thumb/9/9d/Thomas_Edison2.jpg/330px-Thomas_Edison2.jpg",
    "Thomas_Edison",
  ],
  Thucydides: [
    "wikipedia/commons/thumb/2/2d/Thucydides_pushkin01.jpg/330px-Thucydides_pushkin01.jpg",
    "Thucydides",
  ],
  "Tim Berners-Lee": [
    "wikipedia/commons/thumb/d/d1/Tim_Berners-Lee_at_the_2025_Web_Summit_%28Cropped%29.jpg/330px-Tim_Berners-Lee_at_the_2025_Web_Summit_%28Cropped%29.jpg",
    "Tim_Berners-Lee",
  ],
  "Toni Morrison": [
    "wikipedia/commons/thumb/3/3a/Toni_Morrison.jpg/330px-Toni_Morrison.jpg",
    "Toni_Morrison",
  ],
  "Tupac Shakur": [
    "wikipedia/commons/thumb/b/b8/Tupac_Shakur_in_1995.jpg/330px-Tupac_Shakur_in_1995.jpg",
    "Tupac_Shakur",
  ],
  "Ursula Burns": [
    "wikipedia/commons/thumb/9/9c/Ursula-Burns.jpg/330px-Ursula-Burns.jpg",
    "Ursula_Burns",
  ],
  "Usain Bolt": [
    "wikipedia/commons/thumb/c/c3/Usain_Bolt_smiling_Berlin_2009.JPG/330px-Usain_Bolt_smiling_Berlin_2009.JPG",
    "Usain_Bolt",
  ],
  "Venus Williams": [
    "wikipedia/commons/thumb/1/19/Venus_Williams_%282025_DC_Open%29_crop.jpg/330px-Venus_Williams_%282025_DC_Open%29_crop.jpg",
    "Venus_Williams",
  ],
  "Viktor Frankl": [
    "wikipedia/commons/thumb/f/fe/Viktor_Frankl2.jpg/330px-Viktor_Frankl2.jpg",
    "Viktor_Frankl",
  ],
  "Vince Lombardi": [
    "wikipedia/commons/thumb/c/c5/Vince_Lombardi_%281913-1970%29_in_1964_Crop.jpg/330px-Vince_Lombardi_%281913-1970%29_in_1964_Crop.jpg",
    "Vince_Lombardi",
  ],
  "Vincent van Gogh": [
    "wikipedia/commons/thumb/4/4c/Vincent_van_Gogh_-_Self-Portrait_-_Google_Art_Project_%28454045%29.jpg/330px-Vincent_van_Gogh_-_Self-Portrait_-_Google_Art_Project_%28454045%29.jpg",
    "Vincent_van_Gogh",
  ],
  "Viola Davis": [
    "wikipedia/commons/thumb/7/75/Viola_Davis_2026_%28cropped%29.jpg/330px-Viola_Davis_2026_%28cropped%29.jpg",
    "Viola_Davis",
  ],
  Virgil: [
    "wikipedia/commons/thumb/1/15/Virgil_mosaic_in_the_Bardo_National_Museum_%28Tunis%29_%2812241228546%29.jpg/330px-Virgil_mosaic_in_the_Bardo_National_Museum_%28Tunis%29_%2812241228546%29.jpg",
    "Virgil",
  ],
  "Virginia Woolf": [
    "wikipedia/commons/thumb/0/0b/George_Charles_Beresford_-_Virginia_Woolf_in_1902_-_Restoration.jpg/330px-George_Charles_Beresford_-_Virginia_Woolf_in_1902_-_Restoration.jpg",
    "Virginia_Woolf",
  ],
  Voltaire: [
    "wikipedia/commons/thumb/b/bf/Nicolas_de_Largilli%C3%A8re_-_Portrait_de_Voltaire_%281694-1778%29_en_1718_-_P208_-_mus%C3%A9e_Carnavalet_-_5_%28cropped%29.jpg/330px-Nicolas_de_Largilli%C3%A8re_-_Portrait_de_Voltaire_%281694-1778%29_en_1718_-_P208_-_mus%C3%A9e_Carnavalet_-_5_%28cropped%29.jpg",
    "Voltaire",
  ],
  "W. E. B. Du Bois": [
    "wikipedia/commons/thumb/6/6a/W.E.B._Du_Bois_by_James_E._Purdy%2C_1907_%283x4%29.jpg/330px-W.E.B._Du_Bois_by_James_E._Purdy%2C_1907_%283x4%29.jpg",
    "W._E._B._Du_Bois",
  ],
  "Walt Whitman": [
    "wikipedia/commons/thumb/f/fa/Walt_Whitman_-_George_Collins_Cox.jpg/330px-Walt_Whitman_-_George_Collins_Cox.jpg",
    "Walt_Whitman",
  ],
  "Wangari Maathai": [
    "wikipedia/commons/thumb/d/da/Wangari_Maathai_in_2001.jpg/330px-Wangari_Maathai_in_2001.jpg",
    "Wangarĩ_Maathai",
  ],
  "Warren Buffett": [
    "wikipedia/commons/thumb/d/d4/Warren_Buffett_at_the_2015_SelectUSA_Investment_Summit_%28cropped%29.jpg/330px-Warren_Buffett_at_the_2015_SelectUSA_Investment_Summit_%28cropped%29.jpg",
    "Warren_Buffett",
  ],
  "Wayne Gretzky": [
    "wikipedia/commons/thumb/c/cc/Andrew_Scheer_with_Wayne_Gretzky_%2848055697168%29_%28cropped%29.jpg/330px-Andrew_Scheer_with_Wayne_Gretzky_%2848055697168%29_%28cropped%29.jpg",
    "Wayne_Gretzky",
  ],
  "Wilbur Wright": [
    "wikipedia/commons/thumb/3/38/Wilbur_Wright-crop.jpg/330px-Wilbur_Wright-crop.jpg",
    "Wilbur_Wright",
  ],
  "Will Smith": [
    "wikipedia/commons/thumb/5/55/TechCrunch_Disrupt_San_Francisco_2019_-_Day_1_%2848834070763%29_%28cropped%29.jpg/330px-TechCrunch_Disrupt_San_Francisco_2019_-_Day_1_%2848834070763%29_%28cropped%29.jpg",
    "Will_Smith",
  ],
  "William H. McRaven": [
    "wikipedia/commons/thumb/3/34/ADM_William_H._McRaven_2012.jpg/330px-ADM_William_H._McRaven_2012.jpg",
    "William_H._McRaven",
  ],
  "William James": [
    "wikipedia/commons/thumb/9/9c/William_James_b1842c.jpg/330px-William_James_b1842c.jpg",
    "William_James",
  ],
  "William Shakespeare": [
    "wikipedia/commons/thumb/2/21/William_Shakespeare_by_John_Taylor%2C_edited.jpg/330px-William_Shakespeare_by_John_Taylor%2C_edited.jpg",
    "William_Shakespeare",
  ],
  "Wilma Rudolph": [
    "wikipedia/commons/thumb/5/52/Wilma_Rudolph_1960.jpg/330px-Wilma_Rudolph_1960.jpg",
    "Wilma_Rudolph",
  ],
  "Winston Churchill": [
    "wikipedia/commons/thumb/0/02/Sir_Winston_Churchill_-_19086236948_%28restored%29.jpg/330px-Sir_Winston_Churchill_-_19086236948_%28restored%29.jpg",
    "Winston_Churchill",
  ],
  "Wole Soyinka": [
    "wikipedia/commons/thumb/7/78/Wole_Soyinka_in_2018_%283x4_cropped%29.jpg/330px-Wole_Soyinka_in_2018_%283x4_cropped%29.jpg",
    "Wole_Soyinka",
  ],
  "Yogi Berra": [
    "wikipedia/commons/thumb/e/e4/Yogi_Berra_%281957%29_%28cropped%29.jpg/330px-Yogi_Berra_%281957%29_%28cropped%29.jpg",
    "Yogi_Berra",
  ],
  "Zaha Hadid": [
    "wikipedia/commons/thumb/7/73/Zaha_Hadid_in_Heydar_Aliyev_Cultural_center_in_Baku_nov_2013.jpg/330px-Zaha_Hadid_in_Heydar_Aliyev_Cultural_center_in_Baku_nov_2013.jpg",
    "Zaha_Hadid",
  ],
  "Zora Neale Hurston": [
    "wikipedia/commons/thumb/5/57/Hurston-Zora-Neale-LOC.jpg/330px-Hurston-Zora-Neale-LOC.jpg",
    "Zora_Neale_Hurston",
  ],
};
