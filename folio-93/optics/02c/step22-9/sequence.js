/* 02 · V44 — local 24 fps edit list, byte offsets from visit-w and visit-m. */
(()=>{
'use strict';
const transferURL=new URL('../step22-8/visit-loader.js',document.currentScript.src);
const cueURL=new URL('../step22-2/cue-worker.js',document.currentScript.src);
const baseURL=new URL('../visit-20-12-6/sequence.js',document.currentScript.src).href;
const masters={"w":{"codec":"avc1.64002a","cfg":[1,100,0,42,255,225,0,28,103,100,0,42,172,217,64,35,1,230,154,128,128,128,160,0,0,3,0,32,0,0,6,1,227,6,50,192,1,0,6,104,235,225,178,200,176,253,248,248,0],"frames":[[0,5128,93845,1],[4,98973,20683,0],[2,119656,5072,0],[1,124728,2990,0],[3,127718,3213,0],[8,130931,22301,0],[6,153232,7062,0],[5,160294,4540,0],[7,164834,4871,0],[12,169705,32665,0],[10,202370,16128,0],[9,218498,7601,0],[11,226099,10465,0],[15,236564,32628,0],[13,269192,13570,0],[14,282762,11907,0],[18,294669,37806,0],[16,332475,15916,0],[17,348391,19125,0],[22,367516,44086,0],[20,411602,30202,0],[19,441804,17430,0],[21,459234,22780,0],[25,482014,42494,0],[23,524508,26809,0],[24,551317,21758,0],[29,573075,45311,0],[27,618386,31991,0],[26,650377,23835,0],[28,674212,22788,0],[33,697000,48305,0],[31,745305,27004,0],[30,772309,21201,0],[32,793510,16967,0],[34,810477,19488,0],[35,829965,73042,1],[39,903007,32723,0],[37,935730,12996,0],[36,948726,9937,0],[38,958663,8411,0],[41,967074,20014,0],[40,987088,7754,0],[42,994842,78477,1],[45,1073319,9896,0],[43,1083215,4867,0],[44,1088082,3378,0],[47,1091460,6964,0],[46,1098424,3404,0],[48,1101828,161996,1],[52,1263824,26797,0],[50,1290621,9906,0],[49,1300527,5459,0],[51,1305986,8627,0],[56,1314613,50197,0],[54,1364810,29463,0],[53,1394273,15075,0],[55,1409348,21329,0],[58,1430677,43706,0],[57,1474383,24915,0],[60,1499298,42962,0],[59,1542260,28923,0],[61,1571183,39045,0],[62,1610228,39927,0],[63,1650155,38300,0],[64,1688455,36035,0],[65,1724490,41431,0],[66,1765921,40383,0],[67,1806304,40363,0],[68,1846667,37517,0],[69,1884184,41388,0],[70,1925572,42079,0],[71,1967651,39566,0],[72,2007217,37748,0],[73,2044965,35886,0],[74,2080851,38141,0],[75,2118992,40062,0],[76,2159054,65968,1],[80,2225022,44998,0],[78,2270020,22816,0],[77,2292836,14901,0],[79,2307737,9027,0],[83,2316764,29416,0],[81,2346180,8902,0],[82,2355082,6204,0],[84,2361286,78440,1],[88,2439726,26101,0],[86,2465827,8140,0],[85,2473967,6479,0],[87,2480446,4525,0],[92,2484971,20639,0],[90,2505610,7827,0],[89,2513437,5775,0],[91,2519212,5359,0],[95,2524571,12327,0],[93,2536898,5752,0],[94,2542650,5572,0],[96,2548222,98471,1],[100,2646693,18581,0],[98,2665274,4282,0],[97,2669556,2685,0],[99,2672241,2569,0],[101,2674810,9358,0],[102,2684168,86899,1],[106,2771067,14995,0],[104,2786062,6460,0],[103,2792522,3506,0],[105,2796028,3646,0],[110,2799674,17659,0],[108,2817333,9133,0],[107,2826466,4812,0],[109,2831278,6618,0],[114,2837896,25730,0],[112,2863626,13352,0],[111,2876978,9004,0],[113,2885982,11830,0],[116,2897812,27668,0],[115,2925480,13684,0],[117,2939164,21984,0],[118,2961148,28162,0],[119,2989310,23446,0],[120,3012756,25556,0],[121,3038312,25012,0],[122,3063324,25501,0],[123,3088825,28949,0],[124,3117774,26394,0],[125,3144168,27860,0],[126,3172028,26634,0],[127,3198662,26115,0],[128,3224777,28152,0],[129,3252929,27870,0],[130,3280799,27174,0],[131,3307973,25390,0],[132,3333363,24682,0],[133,3358045,28850,0],[134,3386895,28180,0],[135,3415075,27138,0],[136,3442213,43151,1],[139,3485364,39949,0],[137,3525313,23000,0],[138,3548313,21970,0],[141,3570283,39337,0],[140,3609620,17312,0],[145,3626932,59918,0],[143,3686850,22849,0],[142,3709699,16153,0],[144,3725852,14171,0],[149,3740023,67261,0],[147,3807284,18641,0],[146,3825925,12757,0],[148,3838682,12184,0],[153,3850866,66171,0],[151,3917037,18852,0],[150,3935889,9527,0],[152,3945416,9386,0],[157,3954802,54737,0],[155,4009539,14597,0],[154,4024136,8810,0],[156,4032946,8335,0],[161,4041281,49233,0],[159,4090514,12702,0],[158,4103216,8696,0],[160,4111912,7243,0],[165,4119155,33137,0],[163,4152292,13169,0],[162,4165461,8230,0],[164,4173691,8303,0],[167,4181994,20743,0],[166,4202737,9045,0],[168,4211782,163419,1],[172,4375201,48132,0],[170,4423333,15145,0],[169,4438478,9444,0],[171,4447922,10242,0],[176,4458164,43266,0],[174,4501430,15981,0],[173,4517411,11052,0],[175,4528463,10648,0],[180,4539111,44212,0],[178,4583323,22536,0],[177,4605859,10159,0],[179,4616018,11904,0],[184,4627922,46376,0],[182,4674298,20555,0],[181,4694853,13021,0],[183,4707874,14025,0],[188,4721899,47893,0],[186,4769792,22890,0],[185,4792682,14617,0],[187,4807299,13405,0],[192,4820704,49069,0],[190,4869773,23534,0],[189,4893307,14972,0],[191,4908279,15973,0],[196,4924252,47632,0],[194,4971884,24830,0],[193,4996714,17883,0],[195,5014597,16239,0],[200,5030836,49052,0],[198,5079888,30045,0],[197,5109933,16286,0],[199,5126219,17899,0],[202,5144118,30719,0],[201,5174837,18691,0],[203,5193528,82830,1],[205,5276358,36460,0],[204,5312818,15851,0],[206,5328669,82757,1],[210,5411426,47212,0],[208,5458638,30278,0],[207,5488916,16740,0],[209,5505656,19070,0],[213,5524726,47081,0],[211,5571807,22630,0],[212,5594437,17918,0],[216,5612355,45049,0],[214,5657404,21169,0],[215,5678573,20496,0],[218,5699069,41867,0],[217,5740936,22676,0],[221,5763612,44942,0],[219,5808554,31268,0],[220,5839822,26897,0],[223,5866719,39791,0],[222,5906510,28095,0],[224,5934605,34416,0],[225,5969021,39271,0],[226,6008292,38999,0],[227,6047291,62985,1],[228,6110276,33877,0],[231,6144153,44160,0],[229,6188313,30549,0],[230,6218862,26468,0],[233,6245330,37298,0],[232,6282628,20622,0],[237,6303250,55266,0],[235,6358516,25958,0],[234,6384474,18250,0],[236,6402724,16748,0],[241,6419472,56168,0],[239,6475640,19611,0],[238,6495251,14450,0],[240,6509701,13677,0],[245,6523378,43279,0],[243,6566657,15298,0],[242,6581955,8864,0],[244,6590819,8671,0],[249,6599490,40348,0],[247,6639838,12636,0],[246,6652474,8473,0],[248,6660947,7892,0],[253,6668839,36394,0],[251,6705233,10235,0],[250,6715468,7501,0],[252,6722969,6011,0],[257,6728980,28721,0],[255,6757701,8236,0],[254,6765937,6799,0],[256,6772736,6085,0],[261,6778821,19140,0],[259,6797961,8784,0],[258,6806745,6524,0],[260,6813269,5692,0],[262,6818961,94335,1],[263,6913296,8826,0],[264,6922122,118827,1],[268,7040949,30393,0],[266,7071342,9339,0],[265,7080681,6272,0],[267,7086953,6848,0],[272,7093801,31507,0],[270,7125308,11381,0],[269,7136689,8007,0],[271,7144696,7797,0],[276,7152493,32324,0],[274,7184817,14172,0],[273,7198989,7443,0],[275,7206432,8299,0],[280,7214731,33661,0],[278,7248392,13076,0],[277,7261468,8614,0],[279,7270082,9665,0],[284,7279747,30043,0],[282,7309790,12537,0],[281,7322327,8987,0],[283,7331314,7765,0],[288,7339079,23505,0],[286,7362584,16634,0],[285,7379218,8240,0],[287,7387458,9042,0],[289,7396500,77336,1],[293,7473836,30262,0],[291,7504098,10912,0],[290,7515010,7097,0],[292,7522107,6953,0],[297,7529060,30190,0],[295,7559250,10029,0],[294,7569279,7944,0],[296,7577223,6908,0],[301,7584131,29772,0],[299,7613903,10551,0],[298,7624454,5994,0],[300,7630448,6634,0],[304,7637082,25700,0],[302,7662782,6657,0],[303,7669439,5313,0],[308,7674752,19568,0],[306,7694320,7905,0],[305,7702225,6006,0],[307,7708231,5657,0],[309,7713888,72412,1],[311,7786300,8298,0],[310,7794598,4461,0],[312,7799059,84945,1],[316,7884004,16138,0],[314,7900142,6419,0],[313,7906561,3987,0],[315,7910548,4520,0],[320,7915068,21621,0],[318,7936689,9637,0],[317,7946326,6037,0],[319,7952363,7021,0],[324,7959384,29199,0],[322,7988583,15753,0],[321,8004336,7228,0],[323,8011564,9720,0],[327,8021284,31085,0],[325,8052369,13631,0],[326,8066000,12171,0],[331,8078171,31872,0],[329,8110043,22114,0],[328,8132157,15858,0],[330,8148015,16444,0],[333,8164459,26902,0],[332,8191361,19587,0],[334,8210948,25725,0],[335,8236673,23421,0],[336,8260094,24906,0],[337,8285000,23750,0],[338,8308750,25144,0],[339,8333894,27144,0],[340,8361038,27997,0],[341,8389035,26886,0],[342,8415921,24019,0],[343,8439940,25186,0],[344,8465126,28799,0],[345,8493925,26541,0],[346,8520466,35820,1],[349,8556286,28856,0],[347,8585142,22320,0],[348,8607462,22567,0],[352,8630029,26923,0],[350,8656952,20865,0],[351,8677817,13758,0],[356,8691575,27413,0],[354,8718988,18730,0],[353,8737718,12624,0],[355,8750342,12496,0],[360,8762838,30071,0],[358,8792909,17197,0],[357,8810106,11684,0],[359,8821790,11607,0],[362,8833397,20657,0],[361,8854054,7220,0],[366,8861274,31530,0],[364,8892804,12062,0],[363,8904866,9665,0],[365,8914531,7192,0],[370,8921723,25601,0],[368,8947324,9941,0],[367,8957265,7595,0],[369,8964860,7068,0],[374,8971928,24208,0],[372,8996136,11314,0],[371,9007450,6066,0],[373,9013516,6429,0],[378,9019945,20541,0],[376,9040486,9048,0],[375,9049534,6369,0],[377,9055903,5593,0],[380,9061496,11942,0],[379,9073438,5474,0],[381,9078912,45750,1],[382,9124662,6415,0],[383,9131077,37548,1]],"width":2240,"height":960,"size":9168625},"m":{"codec":"avc1.640020","cfg":[1,100,0,32,255,225,0,27,103,100,0,32,172,217,64,72,6,218,106,2,2,2,128,0,0,3,0,128,0,0,24,7,140,24,203,1,0,6,104,235,225,242,200,176,253,248,248,0],"frames":[[0,5119,59056,1],[4,64175,14560,0],[2,78735,3392,0],[1,82127,2034,0],[3,84161,2235,0],[8,86396,14623,0],[6,101019,4129,0],[5,105148,3004,0],[7,108152,3004,0],[12,111156,19632,0],[10,130788,7793,0],[9,138581,4216,0],[11,142797,5418,0],[16,148215,21380,0],[14,169595,10376,0],[13,179971,6163,0],[15,186134,6598,0],[20,192732,25175,0],[18,217907,14301,0],[17,232208,9929,0],[19,242137,8666,0],[24,250803,29517,0],[22,280320,17354,0],[21,297674,11081,0],[23,308755,11879,0],[27,320634,29774,0],[25,350408,16140,0],[26,366548,13540,0],[31,380088,32412,0],[29,412500,18194,0],[28,430694,12529,0],[30,443223,10779,0],[34,454002,18248,0],[32,472250,11074,0],[33,483324,8677,0],[35,492001,52844,1],[39,544845,20339,0],[37,565184,7222,0],[36,572406,5086,0],[38,577492,4359,0],[41,581851,12147,0],[40,593998,3942,0],[42,597940,53968,1],[46,651908,5339,0],[44,657247,3315,0],[43,660562,2341,0],[45,662903,2361,0],[47,665264,2866,0],[48,668130,94533,1],[52,762663,14981,0],[50,777644,5422,0],[49,783066,3124,0],[51,786190,4828,0],[56,791018,29505,0],[54,820523,17401,0],[53,837924,8001,0],[55,845925,12033,0],[58,857958,24720,0],[57,882678,13878,0],[60,896556,24988,0],[59,921544,15621,0],[61,937165,20936,0],[62,958101,21780,0],[63,979881,21294,0],[64,1001175,20987,0],[65,1022162,25328,0],[66,1047490,24937,0],[67,1072427,24369,0],[68,1096796,22015,0],[69,1118811,24263,0],[70,1143074,24459,0],[71,1167533,21984,0],[72,1189517,20329,0],[73,1209846,20502,0],[74,1230348,36481,1],[75,1266829,22712,0],[79,1289541,29794,0],[77,1319335,11112,0],[76,1330447,12995,0],[78,1343442,5728,0],[83,1349170,21879,0],[81,1371049,6222,0],[80,1377271,5511,0],[82,1382782,3740,0],[84,1386522,51592,1],[88,1438114,16055,0],[86,1454169,5040,0],[85,1459209,3650,0],[87,1462859,2702,0],[92,1465561,12916,0],[90,1478477,4520,0],[89,1482997,3237,0],[91,1486234,2866,0],[95,1489100,7258,0],[93,1496358,3329,0],[94,1499687,3055,0],[96,1502742,62607,1],[100,1565349,10770,0],[98,1576119,2792,0],[97,1578911,1790,0],[99,1580701,1943,0],[101,1582644,6561,0],[102,1589205,48762,1],[106,1637967,12712,0],[104,1650679,5610,0],[103,1656289,3029,0],[105,1659318,3325,0],[110,1662643,13591,0],[108,1676234,7535,0],[107,1683769,4171,0],[109,1687940,5526,0],[114,1693466,16502,0],[112,1709968,10237,0],[111,1720205,6472,0],[113,1726677,8664,0],[115,1735341,14504,0],[116,1749845,13866,0],[117,1763711,14433,0],[118,1778144,16662,0],[119,1794806,14450,0],[120,1809256,14916,0],[121,1824172,14823,0],[122,1838995,16046,0],[123,1855041,17167,0],[124,1872208,15483,0],[125,1887691,16327,0],[126,1904018,14391,0],[127,1918409,14832,0],[128,1933241,16443,0],[129,1949684,15839,0],[130,1965523,15784,0],[131,1981307,15479,0],[132,1996786,15415,0],[133,2012201,16674,0],[134,2028875,15296,0],[135,2044171,15416,0],[136,2059587,22428,1],[139,2082015,20491,0],[137,2102506,12836,0],[138,2115342,12210,0],[141,2127552,20947,0],[140,2148499,10992,0],[145,2159491,34674,0],[143,2194165,14228,0],[142,2208393,9982,0],[144,2218375,8669,0],[149,2227044,39408,0],[147,2266452,12534,0],[146,2278986,7658,0],[148,2286644,8072,0],[153,2294716,38480,0],[151,2333196,11969,0],[150,2345165,6435,0],[152,2351600,6452,0],[157,2358052,33465,0],[155,2391517,9730,0],[154,2401247,5693,0],[156,2406940,5117,0],[161,2412057,30306,0],[159,2442363,8983,0],[158,2451346,6254,0],[160,2457600,4911,0],[165,2462511,22492,0],[163,2485003,9007,0],[162,2494010,5471,0],[164,2499481,5008,0],[167,2504489,13470,0],[166,2517959,4975,0],[168,2522934,95539,1],[172,2618473,27101,0],[170,2645574,9641,0],[169,2655215,5510,0],[171,2660725,6417,0],[176,2667142,26200,0],[174,2693342,10316,0],[173,2703658,6534,0],[175,2710192,6488,0],[180,2716680,27068,0],[178,2743748,13077,0],[177,2756825,6432,0],[179,2763257,7734,0],[184,2770991,28516,0],[182,2799507,13117,0],[181,2812624,7761,0],[183,2820385,8269,0],[188,2828654,29494,0],[186,2858148,14782,0],[185,2872930,9363,0],[187,2882293,8898,0],[192,2891191,30462,0],[190,2921653,15164,0],[189,2936817,9825,0],[191,2946642,10214,0],[196,2956856,29709,0],[194,2986565,15663,0],[193,3002228,10961,0],[195,3013189,10026,0],[200,3023215,30454,0],[198,3053669,17333,0],[197,3071002,10324,0],[199,3081326,11341,0],[202,3092667,21730,0],[201,3114397,11320,0],[203,3125717,51805,1],[205,3177522,22721,0],[204,3200243,10192,0],[206,3210435,51828,1],[210,3262263,28054,0],[208,3290317,17331,0],[207,3307648,10329,0],[209,3317977,11104,0],[213,3329081,26548,0],[211,3355629,12932,0],[212,3368561,11112,0],[216,3379673,24702,0],[214,3404375,13056,0],[215,3417431,12262,0],[219,3429693,23985,0],[217,3453678,17465,0],[218,3471143,14620,0],[222,3485763,22563,0],[220,3508326,17381,0],[221,3525707,15132,0],[223,3540839,18854,0],[224,3559693,19763,0],[225,3579456,35003,1],[227,3614459,24904,0],[226,3639363,16750,0],[230,3656113,22902,0],[228,3679015,14884,0],[229,3693899,13316,0],[233,3707215,23395,0],[231,3730610,12251,0],[232,3742861,8995,0],[237,3751856,32852,0],[235,3784708,14287,0],[234,3798995,8828,0],[236,3807823,8805,0],[241,3816628,30488,0],[239,3847116,10264,0],[238,3857380,6713,0],[240,3864093,6964,0],[245,3871057,24224,0],[243,3895281,7699,0],[242,3902980,5095,0],[244,3908075,4690,0],[249,3912765,22160,0],[247,3934925,7471,0],[246,3942396,4971,0],[248,3947367,4350,0],[253,3951717,20264,0],[251,3971981,5624,0],[250,3977605,4153,0],[252,3981758,3236,0],[257,3984994,16318,0],[255,4001312,4691,0],[254,4006003,3476,0],[256,4009479,2976,0],[259,4012455,6470,0],[258,4018925,3346,0],[260,4022271,58337,1],[263,4080608,7045,0],[261,4087653,2836,0],[262,4090489,2540,0],[264,4093029,65614,1],[268,4158643,16311,0],[266,4174954,4934,0],[265,4179888,3330,0],[267,4183218,3508,0],[272,4186726,16169,0],[270,4202895,5710,0],[269,4208605,3617,0],[271,4212222,4269,0],[276,4216491,17685,0],[274,4234176,7017,0],[273,4241193,4041,0],[275,4245234,4608,0],[280,4249842,18233,0],[278,4268075,7725,0],[277,4275800,4525,0],[279,4280325,5075,0],[284,4285400,17003,0],[282,4302403,7317,0],[281,4309720,5087,0],[283,4314807,4395,0],[288,4319202,13461,0],[286,4332663,9148,0],[285,4341811,4750,0],[287,4346561,5398,0],[289,4351959,47714,1],[293,4399673,19547,0],[291,4419220,6806,0],[290,4426026,4197,0],[292,4430223,3837,0],[297,4434060,18071,0],[295,4452131,5665,0],[294,4457796,4372,0],[296,4462168,3789,0],[301,4465957,18342,0],[299,4484299,5885,0],[298,4490184,3304,0],[300,4493488,3851,0],[305,4497339,16726,0],[303,4514065,5124,0],[302,4519189,3701,0],[304,4522890,3578,0],[308,4526468,10371,0],[306,4536839,3501,0],[307,4540340,2748,0],[309,4543088,46088,1],[311,4589176,4780,0],[310,4593956,2228,0],[312,4596184,53771,1],[316,4649955,8927,0],[314,4658882,3475,0],[313,4662357,2122,0],[315,4664479,2382,0],[320,4666861,12674,0],[318,4679535,5727,0],[317,4685262,3127,0],[319,4688389,3943,0],[324,4692332,18131,0],[322,4710463,8714,0],[321,4719177,4237,0],[323,4723414,5888,0],[328,4729302,19887,0],[326,4749189,11849,0],[325,4761038,7192,0],[327,4768230,8036,0],[332,4776266,18552,0],[330,4794818,13535,0],[329,4808353,9076,0],[331,4817429,8388,0],[335,4825817,17261,0],[333,4843078,10362,0],[334,4853440,10133,0],[336,4863573,14560,0],[337,4878133,14763,0],[338,4892896,16272,0],[339,4909168,17188,0],[340,4926356,17732,0],[341,4944088,17650,0],[342,4961738,15542,0],[343,4977280,16241,0],[344,4993521,18611,0],[345,5012132,16821,0],[346,5028953,23734,1],[349,5052687,18124,0],[347,5070811,13298,0],[348,5084109,12751,0],[352,5096860,16818,0],[350,5113678,10989,0],[351,5124667,7553,0],[356,5132220,17015,0],[354,5149235,10030,0],[353,5159265,7079,0],[355,5166344,6292,0],[360,5172636,19485,0],[358,5192121,9777,0],[357,5201898,5766,0],[359,5207664,6095,0],[364,5213759,21065,0],[362,5234824,9261,0],[361,5244085,4369,0],[363,5248454,5485,0],[368,5253939,15330,0],[366,5269269,6058,0],[365,5275327,3816,0],[367,5279143,3713,0],[372,5282856,16397,0],[370,5299253,6414,0],[369,5305667,3980,0],[371,5309647,3234,0],[376,5312881,14608,0],[374,5327489,5489,0],[373,5332978,3475,0],[375,5336453,3392,0],[380,5339845,10436,0],[378,5350281,4191,0],[377,5354472,2840,0],[379,5357312,2934,0],[381,5360246,30708,1],[382,5390954,3344,0],[383,5394298,25362,1]],"width":1152,"height":864,"size":5419660}};

// The H.264 packets are the two original V44 cuts, in decode order.
// Only present decoded source frames. An epoch invalidates in-flight work
// when a new question, a backwards swipe, or a resize changes the target.
const portraitOffsets=[412,412,412,412,412,412,412,412,412,412,412,414,414,416,420,422,426,432,436,442,446,452,458,464,468,474,480,484,488,492,496,498,500,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,498,494,488,480,470,460,450,438,426,414,402,390,376,364,354,342,332,324,316,310,304,302,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,302,304,306,310,314,320,326,334,340,348,356,364,372,380,388,396,402,410,416,422,426,430,432,434,436,436,434,434,434,434,432,432,430,430,428,428,426,424,424,422,420,420,418,418,416,416,414,414,414,414,412,412,412,412,412,412,412,412,412,412,412,412,412,412,412,412,412,412,414,416,418,422,426,432,438,444,452,460,468,476,484,494,502,512,520,528,538,546,554,560,568,574,578,584,586,590,592,592,592,592,592,592,592,592,592,592,592,592,592,590,588,582,576,566,556,544,532,520,506,490,476,462,446,432,418,406,392,382,372,362,356,350,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,302,306,312,322,332,344,356,370,384,398,412,424,438,450,460,468,474,478,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480];
const APPROACH=[338,342,346,350,356,364,374];
const CUTS=[0,9,48,76,96,168,278,334,384];
class Reel{
 constructor(canvas,index,bytes,onPresent){
  this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false,desynchronized:false});
  this.canvas.width=index.width;this.canvas.height=index.height;
  this.src=bytes;this.idx=index;this.out=onPresent;
  this.config={codec:index.codec,description:new Uint8Array(index.cfg),codedWidth:index.width,codedHeight:index.height,hardwareAcceleration:'no-preference',optimizeForLatency:true};
  this.stamp=0;this.queue=[];this.cue=-1;this.last=-1;this.clock=0;this.alive=true;this.paused=false;
  this.mode=window.VideoDecoder&&window.EncodedVideoChunk&&!new URLSearchParams(location.search).has('native')?'codec':'native';
  if(this.mode==='native')this.native();
 }
 async prime(){
  this.firsts=new Map();
  const keys=[0,9,48,278,334,383];
  if(this.mode!=='codec')return this.primeNative();
  // Keep just the first presented frame of each beat, not a future poster.
  // Cache seven more source exposures for a brief lens approach. Copy
  // to bitmaps so that the extra frames do not pin decoder surfaces.
  let grab=null,worker=null;
  if(window.Worker&&window.VideoFrame?.prototype.clone&&window.OffscreenCanvas){
   try{
    worker=this.loader=new Worker(cueURL);
    worker.onerror=e=>{e.preventDefault();worker.terminate();this.loader=null};
    let returns=0;
    worker.onmessage=({data:{n,bitmap}})=>{
     if(!this.alive){bitmap?.close();return}
     if(bitmap){
      this.firsts.get(n)?.close();
      this.firsts.set(n,bitmap);
     }
     if(++returns===APPROACH.length){worker.terminate();this.loader=null}
    };
   }catch{worker=null}
  }
  if(window.OffscreenCanvas?.prototype.transferToImageBitmap){
   const buffer=new OffscreenCanvas(this.idx.width,this.idx.height);
   grab=buffer.getContext('2d',{alpha:false});
   if(grab)keys.push(...APPROACH);
  }
  const wanted=new Set(keys),packets=this.idx.frames;
  const decoder=new VideoDecoder({output:f=>{
   const n=Math.round(f.timestamp*.000024);
   if(!this.alive||!wanted.has(n)){f.close();return}
   if(grab&&APPROACH.includes(n)){
    if(worker&&this.loader){
     // The clone refers to the same surface until its worker copy arrives.
     // This keeps deep links and instant swipes independently playable.
     const keep=f.clone();
     try{worker.postMessage({n,f},[f]);this.firsts.set(n,keep);return}
     catch{keep.close();worker.terminate();this.loader=null}
    }
    try{grab.drawImage(f,0,0);this.firsts.set(n,grab.canvas.transferToImageBitmap())}catch{}
    f.close();
   }else this.firsts.set(n,f);
  },error:()=>{}});
  try{
   decoder.configure(this.config);
   let take=false;
   for(let i=0;i<packets.length;i++){
    const [n,pos,size,key]=packets[i];
    if(key){let j=i+1;while(packets[j]&&!packets[j][3])j++;
     take=keys.some(k=>k>=n&&k<(packets[j]?.[0]??384));
    }
    if(!take)continue;
    decoder.decode(new EncodedVideoChunk({type:key?'key':'delta',timestamp:Math.round(n*1e6/24),data:this.src.subarray(pos,pos+size)}));
    if(i%10===0&&decoder.decodeQueueSize>9)await new Promise(r=>setTimeout(r,5));
    if(!this.alive)break;
   }
   await decoder.flush();
  }catch{if(this.alive){this.native();await this.primeNative()}}
  finally{if(decoder.state!=='closed')decoder.close()}
 }

 async primeNative(){
  const v=this.video;
  const once=event=>new Promise(resolve=>{
   const finish=e=>{clearTimeout(timer);v.removeEventListener(event,finish);resolve(!!e)};
   const timer=setTimeout(finish,1800);v.addEventListener(event,finish,{once:true});
  });
  if(!v.readyState&&!await once('loadedmetadata'))return;
  for(const n of [0,9,48,278,334,383]){
   if(!this.alive)break;
   if(this.firsts.has(n))continue;
   const ready=once('seeked');v.currentTime=(n+.25)/24;
   if(!await ready||!this.alive)return;
   try{const f=await createImageBitmap(v);if(this.alive)this.firsts.set(n,f);else f.close()}catch{return}
  }
 }
 cancel(){
  ++this.stamp;
  cancelAnimationFrame(this.raf);this.raf=0;
  if(this.decoder?.state==='configured')this.decoder.close();
  this.decoder=null;
  for(const f of this.queue)f.close();this.queue=[];
  this.stopVideo();
  this.want=-1;
 }
 close(){this.loader?.terminate();if(this.dialogURL)URL.revokeObjectURL(this.dialogURL);this.alive=false;for(const f of this.firsts?.values()||[])f.close();this.cancel();if(this.video){this.video.removeAttribute('src');this.video.load();URL.revokeObjectURL(this.url)}}
 native(){
  this.mode='native';const v=this.video=document.createElement('video');
  this.url=master===this.src?URL.createObjectURL(new Blob([this.src],{type:'video/mp4'})):filmURL('w');
  v.muted=v.defaultMuted=v.playsInline=true;v.preload='auto';v.src=this.url;
  this.useClock=!!v.requestVideoFrameCallback;
  const read=()=>{
    if(!this.alive||this.cue<0||v.readyState<2||v.seeking)return;
    if(this.want<0){if(!this.useClock)this.schedule();return}
    const n=Math.floor(v.currentTime*24);
    if(this.want===n)this.present(v,n);
    this.schedule();
  };
  v.addEventListener('seeked',read);v.addEventListener('loadeddata',()=>{if(this.cue>=0)this.tick()});
  v.addEventListener('error',()=>{if(this.alive)document.body.dataset.failure='codec'});
 }
 stopVideo(){
  if(!this.video)return;
  clearTimeout(this.stall);
  if(this.callback)this.video.cancelVideoFrameCallback(this.callback);
  this.callback=0;this.video.pause();
 }
 playVideo(){
  // A timed shot needs only one seek. Let the native decoder advance
  // between cuts and crop the actual presented frame, even at 120 Hz.
  const v=this.video,gen=this.stamp;
  const valid=()=>this.alive&&gen===this.stamp&&this.cue>=0&&!this.paused;
  const fallback=()=>{
   if(!valid())return;
   this.stopVideo();this.useClock=false;this.tick();
  };
  const next=()=>{
   clearTimeout(this.stall);
   this.stall=setTimeout(fallback,650);
   this.callback=v.requestVideoFrameCallback((_,meta)=>{
    this.callback=0;
    if(!valid())return;
    const n=Math.round(meta.mediaTime*24);
    if(v.seeking||v.readyState<2){next();return}
    if(n>=this.end){
     this.stopVideo();this.want=this.end-1;v.currentTime=(this.want+.25)/24;return;
    }
    if(n>=this.floor)this.present(v,n);
    if(this.lastInCue>=this.end-1){this.stopVideo();return}
    if(this.floor>n+3)v.currentTime=(this.floor+.25)/24;
    if(v.playbackRate!==this.rate)v.playbackRate=this.rate;
    next();
   });
  };
  this.want=-1;
  v.currentTime=(Math.max(this.floor,this.lastInCue)+.25)/24;
  v.playbackRate=this.rate;
  next();v.play().catch(fallback);
 }
 fail(gen){
  if(this.stamp!==gen||!this.alive)return;
  this.cancel();this.native();this.tick();
 }
 restart(target){
  this.cancel();const gen=this.stamp;
  if(this.mode==='native'){this.tick();return}
  const packets=this.idx.frames;let j=0;
  for(let k=0;k<packets.length;k++)if(packets[k][3]&&packets[k][0]<=target)j=k;
  this.next=j;this.inflight=0;this.flush=false;
  try{
   this.decoder=new VideoDecoder({output:frame=>{
    if(this.stamp!==gen){frame.close();return}
    this.inflight--;
    const n=Math.round(frame.timestamp*.000024);
    // A cached first exposure can precede the next decoder output by
    // several frames. Do not spend the shot's clock waiting for startup.
    if(n===this.a+1&&this.lastInCue===this.a&&this.rate===1&&!this.paused){
     this.clock=Math.max(this.clock,performance.now()-1000/24);
    }
    if(n<target||n>=this.end||n<=this.lastInCue){frame.close()}
    else this.queue.push(frame);
    if(this.first===null||this.queue.length===1)this.tick();if(gen===this.stamp)this.feed();
   },error:()=>this.fail(gen)});
   this.decoder.configure(this.config);this.feed();
  }catch{this.fail(gen)}
 }
 feed(){
  const dec=this.decoder,gen=this.stamp,packets=this.idx.frames;
  if(!dec||dec.state!=='configured'||this.flush)return;
  try{
   while(this.queue.length+this.inflight<8){
    const packet=packets[this.next];
    if(!packet||(packet[3]&&packet[0]>=this.end)){
     this.flush=true;dec.flush().catch(()=>this.fail(gen));return
    }
    const [f,at,len,key]=packet;this.next++;this.inflight++;
    dec.decode(new EncodedVideoChunk({timestamp:Math.round(f*1000000/24),type:key?'key':'delta',data:this.src.subarray(at,at+len)}));
   }
  }catch{this.fail(gen)}
 }
 select(i,at=CUTS[i]){
  if(!this.alive||i===this.cue)return;
  this.rate=1;this.cue=i;this.a=at;this.end=CUTS[i+1];this.floor=this.a;
  this.first=null;this.lastInCue=this.a-1;this.clock=0;

  const instant=this.firsts?.get(this.a);
  if(instant){this.present(instant,this.a);if(this.a===this.end-1){this.cancel();return}}
  this.restart(this.a);
 }
 land(){
  if(this.cue!==7||this.floor===383)return;
  this.floor=383;if(this.lastInCue<383){const f=this.firsts?.get(383);if(f){this.cancel();this.present(f,383)}else this.restart(383)}
 }
 present(source,n){
  if(n<this.floor||n>=this.end||n<=this.lastInCue)return;
  if(this.first===null){this.first=performance.now();this.clock=this.first}

  const portrait=phone.matches,sw=portrait?1280:2240;
  if(this.canvas.width!==sw)this.canvas.width=sw;
  this.ctx.drawImage(source,portrait?portraitOffsets[n]:0,0,sw,960,0,0,sw,960);
  this.last=this.lastInCue=n;this.out(n,this.cue,this.mode);
 }
 schedule(){
  if(!this.alive||this.paused||this.lastInCue>=this.end-1||this.raf)return;
  this.raf=requestAnimationFrame(()=>{this.raf=0;this.tick()});
 }
 tick(){
  if(!this.alive||this.cue<0||this.paused&&this.first!==null)return;
  if(this.mode==='native'&&this.useClock&&!this.paused){
   if(this.video.readyState>=1&&!this.callback&&this.lastInCue<this.end-1)this.playVideo();
   return;
  }
  // Let the reader see the expression before the subject rises.
  let elapsed=this.first===null?0:Math.max(0,performance.now()-this.clock)*this.rate;
  if(this.cue===4&&elapsed>305)elapsed-=Math.min(640,elapsed-305);
  const need=Math.min(this.end-1,Math.max(this.floor,this.a+Math.floor(elapsed*.024)));
  if(this.cue===7&&need-this.lastInCue>1){
   for(let i=APPROACH.length-1;i>=0;i--){
    const n=APPROACH[i];
    if(n<=need&&n>this.lastInCue&&n>=this.floor&&this.firsts.has(n)){
     this.present(this.firsts.get(n),n);break;
    }
   }
  }
  if(this.mode==='native'){
   const v=this.video;
   if(v.readyState===0||v.seeking)return;
   if(need>this.lastInCue){this.want=need;v.currentTime=(need+.12)/24;return}
   this.schedule();return;
  }
  let picked;
  while(this.queue.length&&Math.round(this.queue[0].timestamp*.000024)<=need){
   if(picked)picked.close();picked=this.queue.shift();
  }
  if(picked){this.present(picked,Math.round(picked.timestamp*.000024));picked.close();this.feed()}
  if(this.lastInCue>=this.end-1)this.cancel();else this.schedule();
 }
 freeze(flag){
  if(flag===this.paused)return;
  this.paused=flag;
  if(flag){this.frozen=performance.now();cancelAnimationFrame(this.raf);this.raf=0;this.stopVideo()}
  else{if(this.first!==null)this.clock+=performance.now()-Math.max(this.frozen,this.first);this.tick()}
 }
}

// 20-12-6. Pass the latest scroll destination to the compositor. Never
// schedule a scroll of the document when a reader stops on a covered word.
const windows=[.392,.522,.652,.775];
const sourceFrame=t=>{
 const points=[[.392,76],[.446,95],[.52198,95],[.522,96],[.55,103],[.587,103],[.632,148],
  [.639,148],[.652,168],[.71,205],[.731,205],[.775,278]];
 for(let i=1;i<points.length;i++){
  const [t0,a]=points[i-1],[t1,b]=points[i];
  if(t<=t1)return Math.floor(a+(b-a)*Math.max(0,(t-t0)/(t1-t0))+.00001)
 }
 return 277
};
const belongs=n=>n<76||n>277?0:n<96?3:n<168?4:5;
function createStage212(host,holder){
 const view=document.createElement('canvas');
 view.setAttribute('aria-hidden','true');view.className='plate212';host.append(view);
 const sink=view.getContext('bitmaprenderer'),pixels=sink?null:view.getContext('2d',{alpha:false});
 const url=new URL('../step22-9/compositor.js?v=film-1',baseURL).href;
 const native=new URLSearchParams(location.search).has('native');
 let local=native||!window.Worker||!window.VideoDecoder||!window.OffscreenCanvas||!window.createImageBitmap;
 let send,worker,master,script,backing,actor=0,lastWarm=-1,lastReq='',size='',id=0;
 let last=-1,goal=-1,scene=0,normal=0,lastT=-1,dir=1,serial=0,w,h,m;
 let active=false,fast=false,frozen=false,timer,tween,carry=null,disposeTimeout,bridgeTimer,requestLimit;
 const disabledHere=()=>navigator.connection?.saveData||matchMedia('(forced-colors:active)').matches;
 function present(msg){
  if(msg.type==='native'){retry();return}
  const {bitmap,n,mask,opacity}=msg;
  let transferred=false;
  try{
   if(!active||frozen||msg.size!==size||msg.id!==id||msg.fast!==fast||belongs(n)!==scene)return;
   if(!fast&&last>=0&&goal!==n&&((goal>last&&(n<=last||n>goal))||(goal<last&&(n>=last||n<goal))||goal===last))return;
   if(view.width!==bitmap.width||view.height!==bitmap.height){view.width=bitmap.width;view.height=bitmap.height}
   if(sink){
    if(bitmap instanceof HTMLCanvasElement){
     if(!backing){backing=document.createElement('canvas');backing.className='plate212';backing.setAttribute('aria-hidden','true');view.replaceWith(backing)}
     if(backing.width!==bitmap.width||backing.height!==bitmap.height){backing.width=bitmap.width;backing.height=bitmap.height}
     backing.getContext('2d',{alpha:false}).drawImage(bitmap,0,0)
    }else{sink.transferFromImageBitmap(bitmap);transferred=true}
   }else pixels.drawImage(bitmap,0,0);
   last=n;clearTimeout(bridgeTimer);
   if(last===goal)clearTimeout(requestLimit);
   Object.assign(host.dataset,{frame:n,mask:mask.toFixed(3),opacity:opacity.toFixed(3),decoder:'frame',via:msg.via});
   host.classList.remove('running');host.classList.add('composed212');holder.classList.add('layered212');
  }finally{
   if(!transferred)bitmap?.close?.();
   if(worker)send({type:'ack',visible:last})
  }
 }
 function init(){
  if(send||disabledHere())return;
  const tag=++actor;
  function setup(){
   send({type:'init',base:baseURL,index:{...masters.w,native:local}});
   if(master)send({type:'source',bytes:master});
   if(lastWarm>=0)send({type:'prepare',t:lastWarm});
   if(active){lastReq='';submit()}
  }
  if(!local){
   try{
    worker=new Worker(url);
    worker.onmessage=e=>{if(tag===actor)present(e.data);else e.data.bitmap?.close?.()};
    worker.onerror=()=>{if(tag===actor)retry()};
    send=message=>worker.postMessage(message);setup();return
   }catch{local=true}
  }
  function attach(){
   if(tag!==actor||!window.V44Ink)return;
   send=window.V44Ink(msg=>{if(tag===actor)present(msg)},true);setup();
  }
  if(window.V44Ink)attach();
  else{
   send=()=>{};script=document.createElement('script');script.src=url;
   script.onload=attach;script.onerror=()=>{if(tag===actor)send=null};document.head.append(script)
  }
 }
 function destroy(){
  ++actor;
  if(worker)worker.terminate();else send?.({type:'close'});
  worker=send=null;script?.remove();script=null;lastWarm=-1;
 }
 function retry(){
  if(local)return;
  destroy();local=true;init()
 }
 function source(bytes,matte){
  if(master===bytes)return;
  master=bytes;
  if(master&&worker&&matte)worker.postMessage({type:'source',bytes:matte},[matte.buffer]);
  else if(master&&send)send({type:'source',bytes:master})
 }
 function warm(t){
  if(t<-.125||t>.805||disabledHere())return;
  clearTimeout(disposeTimeout);init();
  if(lastWarm<0||Math.abs(t-lastWarm)>.036){
   lastWarm=t;send?.({type:'prepare',t})
  }
 }
 function submit(allowFallback=false){
  if(!active||frozen||!send||goal<0)return;
  const n=fast?(scene===3?95:scene===4?103:205):goal;
  const read=host.dataset.state==='read';
  const key=[id,size,n,fast,read,allowFallback].join('/');
  if(key===lastReq)return;
  lastReq=key;
  send({type:'goal',id,scene,n,w,h,m,cover:window.v44Viewport?.cover||0,ratio:devicePixelRatio||1,fast,dir,read,size,allowFallback});
  clearTimeout(requestLimit);
  if(!allowFallback&&!fast&&last!==n)requestLimit=setTimeout(()=>submit(true),235)
 }
 function frame(n){
  if(!active)return;
  const next=Math.max([76,96,168][scene-3],Math.min([95,167,277][scene-3],Math.round(n)));
  if(goal>=0&&next!==goal)dir=next>goal?1:-1;
  goal=next;
  if(+host.dataset.aim!==goal)host.dataset.aim=goal;
  submit()
 }
 function stop(){clearTimeout(timer);tween?.kill();tween=null;serial++}
 function rest(){
  if(!active||frozen)return;
  const token=++serial;
  const restFrame=scene===3?95:scene===4?(goal<=108||dir<0&&goal<128?103:148):goal<=213?205:goal<=221?222:goal;
  // Settle towards the reading frame without rewinding a shot that
  // has already passed it, even on a short pause between wheel ticks.
  const to=(restFrame-goal)*dir<0?goal:restFrame;
  const from=goal;
  const land=()=>{
   if(!active||serial!==token)return;
   tween=null;host.dataset.state='read';carry=to===normal?null:{t:lastT,n:to,delta:to-normal};
   frame(to)
  };
  if(fast||Math.abs(from-to)<2){land();return}
  host.dataset.state='settling';
  const clock={n:from};
  tween=gsap.to(clock,{n:to,duration:Math.min(.4,.1+Math.abs(to-from)*.011),
   ease:'power1.inOut',onUpdate:()=>{if(token===serial)frame(clock.n)},onComplete:land})
 }
 function update(i,t,width,height,phone,scanning){
  warm(t);
  if(i<3||i>5||disabledHere()){leave();return}
  const changed=scene!==i,move=lastT!==t,prior=lastT;
  if(changed){
   stop();carry=null;goal=-1;last=-1;active=true;scene=i;id++;
   clearTimeout(bridgeTimer);
   if(host.classList.contains('composed212')||host.classList.contains('running')){
    bridgeTimer=setTimeout(()=>{
     if(last!==-1||!active)return;
     const landing=scene;
     if(landing>=3&&landing<=5)poster.decode().then(()=>{
      if(scene!==landing||last!==-1||!active)return;
      hide();host.classList.remove('running');camera(posterFrames[landing]);
     }).catch(()=>{})
    },550)
   }
  }else if(move&&tween){
   // A wheel tick may arrive before the first easing tick. A zero
   // correction would clamp every later forward frame to this one.
   carry=goal===normal?null:{t:lastT,n:goal,delta:goal-normal};stop()
  }
  w=width;h=height;m=phone;fast=scanning;
  size=[w,h,devicePixelRatio||1].join('-');
  if(!move&&!changed){submit();return}
  if(prior>=0&&t!==prior)dir=t>prior?1:-1;else if(changed)dir=1;
  const next=sourceFrame(t);
  let draw=next;
  if(carry){
   const {t:anchor,n,delta}=carry;
   if(delta*(t-anchor)>=0)draw=delta>0?Math.max(n,next):Math.min(n,next);
   else{
    const edge=windows[scene-3+(delta<0?1:0)],span=Math.min(.034,Math.abs(anchor-edge));
    draw=next+delta*(1-Math.min(1,Math.abs(t-anchor)/Math.max(span,.0001)))
   }
   if(Math.abs(draw-next)<.5)carry=null
  }
  lastT=t;normal=next;
  if(host.dataset.state!=='scrub')host.dataset.state='scrub';
  if(+host.dataset.raw!==next)host.dataset.raw=next;
  frame(draw);clearTimeout(timer);timer=setTimeout(rest,200)
 }
 function scanning(flag){
  if(fast===flag||!active)return;
  fast=flag;submit()
 }
 function hide(){
  host.classList.remove('composed212');holder.classList.remove('layered212')
 }
 function leave(hold=false){
  if(!active)return;
  clearTimeout(bridgeTimer);clearTimeout(requestLimit);stop();
  active=false;scene=0;lastT=-1;last=goal=-1;carry=null;fast=false;
  send?.({type:'idle'});if(!hold)hide();
  for(const k of ['aim','state','opacity','mask','raw','via'])delete host.dataset[k]
 }
 function freeze(flag){
  if(flag===frozen)return;
  frozen=flag;
  if(flag){
   clearTimeout(timer);clearTimeout(requestLimit);tween?.pause();
   if(active)send?.({type:'idle'});
  }else if(active){if(tween)tween.resume();else timer=setTimeout(rest,200);lastReq='';submit()}
 }
 function release(){
  leave();hide();clearTimeout(disposeTimeout);
  disposeTimeout=setTimeout(()=>{
   if(active)return;
   destroy();view.width=view.height=1;
   if(backing)backing.width=backing.height=1;
  },phone.matches?1250:6500)
 }
 return {source,update,scanning,leave,hide,freeze,release,warm};
}

// V44 20-12-6. Scroll owns the chapter. Its presented frame owns the type.
const root=document.documentElement,body=document.body,el=s=>document.querySelector(s);
const section=el('#marketing'),optical=el('#optical'),stage=el('.visit-stage'),paper=el('.folio208');
const film=el('.cinema208'),screen=el('.rush211'),poster=film.querySelector('img'),lens=el('.visit-reel');
const pages=[...paper.querySelectorAll('.passage208')],shots=pages.map(p=>+p.dataset.position);
const stills=pages.map(p=>p.querySelector('img')),starts=[0,.131,.262,.392,.522,.652,.775,.879];
const guide=el('.guide211'),toggle=el('.contents211'),list=el('.list211');
const dots=[...toggle.querySelectorAll('path')],items=[...list.querySelectorAll('button')];
const menu=el('#navigation'),theatre=el('#visit-theatre'),player=theatre.querySelector('video');
const theme=el('meta[name=theme-color]'),phone=matchMedia('(max-aspect-ratio:11/10)');
const space=matchMedia('(min-width:310px) and (min-height:340px)');
const kind=()=>phone.matches?'m':'w';
const filmURL=k=>new URL('../visit/visit-'+k+'.mp4',baseURL).href;
const by=t=>Math.min(1,Math.max(0,t));
const smooth=x=>by(x)*by(x)*(3-2*by(x));
const range=(x,a,b)=>smooth((x-a)/(b-a));
const pageAt=t=>Math.max(0,starts.filter(v=>t>=v).length-1);
let live=false,active=false,route,at=0,travel=0,width=0,height=0,current=-1,lastTime=-1;
let reel=null,primed=false,loadKey='',epoch=0,download,releaseTimer,chosenFrame=-1;
let typography,mode='',hideTimer,forcedUntil=0,previous=[],anchorUntil=0,showStart=0,fastExitUntil=0;
const plates=createStage212(film,paper);
const layered=i=>i>=3&&i<=5;
const blocked=()=>!active||!live||menu.open||document.hidden||theatre.open||body.classList.contains('on-search');
const resume=()=>{reel?.freeze(blocked());plates.freeze(blocked())};
for(const button of [film,...paper.querySelectorAll('.print208')]){
 button.addEventListener('click',()=>{
  if(live&&(!active||stage.inert))return;
  const src=kind()==='w'&&reel&&master?(reel.dialogURL??=URL.createObjectURL(new Blob([reel.src],{type:'video/mp4'}))):filmURL(kind());
  if(player.src!==src)player.src=src;
  player.muted=true;player.currentTime=0;
  theatre.querySelector('.screening').scrollTop=0;
  theatre.showModal();resume();player.play().catch(()=>{});
 });
}
theatre.addEventListener('close',()=>{player.pause();theatre.querySelector('details').open=false;resume()});
if(!window.gsap||!window.ScrollTrigger||!root.classList.contains('has-print'))return;
gsap.registerPlugin(ScrollTrigger);

let master=null,near=false,deepSleep=0;
let fetchTask=null,useWorker=true;
// The page owns the display clock. Hand off just one prefix and one
// verified master. Transfer the mask worker's copy without cloning it.
function startLoader(ticket,key){
 const task=fetchTask=new Worker(transferURL);
 const finish=()=>{
  task.terminate();
  if(task===fetchTask)fetchTask=null;
 };
 function recover(){
  finish();
  if(ticket!==epoch||master)return;
  useWorker=false;unload();if(live)warm();
 }
 task.onerror=e=>{e.preventDefault();recover()};
 task.onmessage=({data})=>{
  if(ticket!==epoch||task!==fetchTask){data.picture?.close();return}
  if(data.failed){recover();return}
  if(data.done){finish();return}
  if(data.picture){
   if(!reel?.alive){data.picture.close();return}
   reel.firsts.get(data.n)?.close();
   reel.firsts.set(data.n,data.picture);return;
  }
  const incoming=data.bytes||data.head;
  if(data.bytes){master=data.bytes;plates.source(master,data.matte)}
  const opened=!!reel;
  if(!opened){
   reel=new Reel(screen,masters[key],incoming,present);
   reel.firsts=new Map();
  }else reel.src=incoming;
  primed=true;film.dataset.source=key;
  resume();
  if(active&&(!opened||current>=3))playShot(true);
 };
 const boundary=masters[key].frames.find(([n,,,intra])=>n===CUTS[3]&&intra);
 task.postMessage({url:new URL(filmURL(key),document.baseURI).href,
  index:masters[key],early:boundary?.[1]||0,firsts:[0,9,48,278,334,383],approach:APPROACH});
}
function unload(){
 fetchTask?.terminate();fetchTask=null;
 clearTimeout(deepSleep);++epoch;plates.source(null);clearTimeout(releaseTimer);download?.abort();download=null;
 reel?.close();reel=null;loadKey='';primed=false;
 film.classList.remove('running');screen.width=4;screen.height=3;
}
function releaseSoon(){
 clearTimeout(releaseTimer);
 // Drop output surfaces during a long absence. Keep the single, verified
 // 9 MB source so a reverse visit never needs a second full-body fetch.
 releaseTimer=setTimeout(()=>{
  if(active||near)return;
  // Reclaim the seven full-size approach surfaces. The six cue frames
  // remain available for a fast reverse; the main decoder fills their gaps.
  for(const n of APPROACH){
   reel?.firsts?.get(n)?.close();
   reel?.firsts?.delete(n);
  }
  deepSleep=setTimeout(()=>{if(!active&&!near)unload()},55000);
 },phone.matches?1800:8000);
}
const approach=new IntersectionObserver(entries=>{
 const entry=entries.at(-1);
 near=entry.isIntersecting;
 if(!live||navigator.connection?.saveData)return;
 if(!near){
  if(!active){releaseSoon();plates.release()}
  return;
 }
 clearTimeout(releaseTimer);clearTimeout(deepSleep);
 warm();
 if(!active)plates.warm(entry.boundingClientRect.top<0 ? .635 : .06);
},{rootMargin:Math.round(innerHeight*5)+'px 0px '+Math.round(innerHeight*2.85)+'px'});
let retryAfter=0;
async function warm(){
 if(performance.now()<retryAfter)return;
 const key='w';
 if(!live||navigator.connection?.saveData||loadKey===key)return;
 unload();loadKey=key;
 const ticket=++epoch;
 const abort=download=new AbortController();stills.slice(3,6).forEach(img=>img.decode().catch(()=>{}));
 try{
  let bytes=master;
  if(!bytes&&useWorker&&window.Worker&&window.VideoDecoder&&window.EncodedVideoChunk&&!new URLSearchParams(location.search).has('native')){
   try{startLoader(ticket,key);return}
   catch{fetchTask?.terminate();fetchTask=null;useWorker=false}
  }
  if(!bytes){
   const res=await fetch(filmURL(key),{signal:abort.signal});
   if(!res.ok)throw Error('Visit media '+res.status);
   if(res.body?.getReader&&window.VideoDecoder&&window.EncodedVideoChunk&&!new URLSearchParams(location.search).has('native')){
    // Index 76 begins a closed GOP. All packets used by the first three
    // cues precede it. Never point a native player at a partial blob.
    const boundary=masters[key].frames.find(([n,,,intra])=>n===CUTS[3]&&intra);
    const stream=res.body.getReader();
    bytes=new Uint8Array(masters[key].size);
    let offset=0;
    for(;;){
     const {value,done}=await stream.read();
     if(epoch!==ticket)return;
     if(done)break;
     bytes.set(value,offset);offset+=value.length;
     if(!reel&&boundary&&offset>=boundary[1]&&offset<bytes.length){
      reel=new Reel(screen,masters[key],bytes,present);
      primed=true;resume();
      if(active&&current<3)playShot(true);
     }
    }
    if(offset!==bytes.length)throw Error('Incomplete visit');
   }else bytes=new Uint8Array(await res.arrayBuffer());
   if(epoch!==ticket)return;
   if(bytes.byteLength!==masters[key].size)throw Error('Visit media changed');
   master=bytes;
  }
  plates.source(bytes);
  const cut=reel??=new Reel(screen,masters[key],bytes,present);
  await cut.prime();
  if(epoch!==ticket)return;
  primed=true;film.dataset.source=key;resume();
  if(active)playShot(true);
 }catch(e){
  if(epoch===ticket){unload();retryAfter=performance.now()+8000;film.dataset.source='poster';console.warn(e.message)}
 }
}
// Only advance from a frame which a visitor may have seen while loading.
const posterFrames=[1,44,52,90,102,206,310,383];
function playShot(loading=false){
 if(current<0||!primed||layered(current)||(!master&&current>=3))return;
 const start=loading?Math.max(CUTS[current],chosenFrame):CUTS[current];
 reel.select(current,start);
 if(current===7){
  // A sustained fast pass still travels through the lens close-ups.
  if(performance.now()<fastExitUntil)reel.rate=4.3;
  if(lastTime>=.978)reel.land();
  else reel.schedule();
 }
}
function camera(n){
 const m=phone.matches;
 const pan=(a,b,i,j)=>a+(b-a)*range(n,i,j);
 let x=50,y=50;
 if(n<48){x=m?pan(44,49,10,34):pan(52,50,11,37);y=m?38:45}
 else if(n<76)x=pan(50,m?20:29,62,75);
 else if(n<102){x=m?20:32;y=37}
 else if(n<168){x=pan(m?20:32,m?65:49,104,121)+((m?13:26)-(m?65:49))*range(n,121,167);y=40}
 else if(n<278)x=n<213?pan(m?13:26,m?60:54,169,207):pan(m?60:54,m?93:66,218,245);
 else if(n<334){x=n<289?(m?93:66):m?pan(78,57,314,334):57;y=36}
 else x=m?pan(57,50,334,348):50;
 if(film.style.getPropertyValue('--look')!==x+'%')film.style.setProperty('--look',x+'%');
 if(film.style.getPropertyValue('--rise')!==y+'%')film.style.setProperty('--rise',y+'%');
}
// The timelines below are sampled by the displayed H.264 frame number.
// Their clock stops on a held expression, in a hidden tab or under the menu.
function typeset(i){
 typography?.revert();typography=null;
 if(i<1||i>2)return;
 const box=pages[i],get=s=>box.querySelector(s);
 const tl=typography=gsap.timeline({paused:true,defaults:{ease:'power2.out'}});
 tl.to({p:0},{p:1,duration:1,ease:'none'},0);
 if(i===1){
  tl.fromTo(get('.what211'),{scale:1.085,xPercent:1.4},{scale:1,xPercent:0,duration:.66,ease:'sine.inOut'},.04);
  tl.fromTo(get('.ask211 span'),{xPercent:5.4},{xPercent:0,duration:.68},.06);
 }else if(i===2){
  tl.fromTo(box.querySelectorAll('.skill211 span'),{yPercent:12,opacity:.78},
   {yPercent:0,opacity:1,duration:.37,stagger:.073},.01);
  tl.fromTo(get('.lead211'),{xPercent:-3},{xPercent:0,duration:.54},0);
  tl.fromTo(get('.end211'),{xPercent:3},{xPercent:0,duration:.53},.09);
 }
 tl.progress(0);
}
function present(n,i,decoder){
 if(!live||i!==current||layered(i))return;
 if(film.classList.contains('composed212'))plates.hide();
 camera(n);
 film.classList.add('running');film.dataset.frame=n;film.dataset.decoder=decoder;
 if(typography)typography.progress(by((n-CUTS[i])/(CUTS[i+1]-CUTS[i]-1)));
}
function select(i){
 if(i===current)return;
 // Retain the composite until the first exposure of the next shot.
 // A cold cut must not reveal the poster underneath for a single paint.
 if(!layered(i))plates.leave(primed&&!!master);
 if(layered(i)&&reel&&reel.cue!==-1){reel.cancel();reel.cue=-1}
 current=i;chosenFrame=-1;
 pages.forEach((p,n)=>p.classList.toggle('chosen211',n===i));
 dots.forEach((d,j)=>d.classList.toggle('on',i===j+1));
 items.forEach((b,j)=>b.setAttribute('aria-current',j+1===i?'step':'false'));
 section.dataset.visit=pages[i].dataset.page;
 if(i<1||i>5)overview('');
 guide.hidden=i<1||i>5;
 typeset(i);
 if(primed&&!layered(i)&&(master||i<3))playShot();
 else{
  // Preserve the current video or the previous composited image until
  // the new full-size bitmap and its own typography can be committed together.
  const hold=layered(i)&&primed&&!navigator.connection?.saveData&&!matchMedia('(forced-colors:active)').matches&&
   (film.classList.contains('running')||film.classList.contains('composed212'));
  if(!hold)film.classList.remove('running');
  if(poster.src!==stills[i].src)poster.src=stills[i].src;
  if(hold)return;
  chosenFrame=posterFrames[i];camera(chosenFrame);typography?.progress(1);
 }
}
// No wheel interception or scroll lock. A brisk swipe exposes a fixed
// transcript, immediately readable even if a clip has not decoded.
function overview(next){
 clearTimeout(hideTimer);
 if(mode!==next){
  if(!next&&list.contains(document.activeElement))toggle.focus({preventScroll:true});
  mode=next;plates.scanning(!!mode);paper.classList.toggle('scanning211',!!mode);
  list.hidden=!mode;toggle.setAttribute('aria-expanded',String(!!mode));
  toggle.setAttribute('aria-label',mode?'현재 질문만 보기':'다섯 질문 모아보기');
 }
}
// Recognise a fling using the original touch timestamps, including during
// media startup. A regular slow drag never needs the overview.
let gesture,quickUntil=0;
function quickRead(now){
 if(!active||!live||current<1||current>5||mode==='fixed'||blocked())return;
 if(!mode)showStart=now;
 fastExitUntil=now+1480;forcedUntil=now+1350;
 overview('fast');scheduleDismiss(now)
}
function scheduleDismiss(now){
 clearTimeout(hideTimer);
 hideTimer=setTimeout(()=>{
  if(mode==='fast'&&!list.contains(document.activeElement))overview('')
 },Math.max(160,forcedUntil-now,showStart+2450-now))
}
window.addEventListener('touchstart',e=>{
 gesture=null;quickUntil=0;
 if(!active||!live||blocked()||e.touches.length!==1||mode==='fixed')return;
 const p=e.touches[0];
 gesture={x:p.clientX,y:p.clientY,t:e.timeStamp,start:scrollY}
},{passive:true});
window.addEventListener('touchmove',e=>{
 if(!gesture||!active||e.touches.length!==1)return;
 const p=e.touches[0],dt=e.timeStamp-gesture.t,dy=Math.abs(p.clientY-gesture.y);
 if(dy>Math.max(155,height*.31)&&dy>Math.abs(p.clientX-gesture.x)*1.7&&dy>dt*1.17&&dt<540){
  const now=performance.now();quickUntil=now+320;
  if(Math.abs(scrollY-gesture.start)>28)quickRead(now)
 }
},{passive:true});
window.addEventListener('touchend',()=>{gesture=null},{passive:true});
window.addEventListener('touchcancel',()=>{gesture=null;quickUntil=0},{passive:true});
let resumeSample=0;
function readSpeed(t,now){
 if(mode==='fixed'||current<1||current>5||t<.064||!active)return;
 if(quickUntil>now){quickRead(now);return}
 if(now<anchorUntil)return;
 const latest=previous.at(-1);
 // A late paint can deliver several normal scroll positions in quick
 // succession. Discard that catch-up burst, not a real touch flick.
 if(latest&&now-latest.now>115&&Math.abs(t-latest.t)<.00025*(now-latest.now)){
  resumeSample=now+140;
 }
 if(now<resumeSample){previous=[{t,now}];return}
 const swipe=phone.matches&&matchMedia('(pointer:coarse)').matches;
 const flick=latest&&now-latest.now<155&&Math.abs(latest.t-t)>(swipe?.092:.122);
 if(latest&&Math.abs(latest.t-t)>.26)previous=[];
 previous=previous.filter(v=>now-v.now<=540);
 previous.push({t,now});
 const rushed=previous.some(v=>{
  const delta=Math.abs(t-v.t),span=now-v.now;
  return span>=80&&((swipe&&delta>.080&&delta>.000252*span)||(delta>.108&&delta>.00033*span)||(delta>.181&&delta>.00028*span))
 });
 if(rushed||flick)quickRead(now);
 // Slow movement after a flick must not keep renewing the still
 // overview. Only a new fast gesture extends its original timeout.
}
list.addEventListener('focusin',()=>{if(mode==='fast')overview('fixed')});
list.addEventListener('pointerdown',()=>{if(mode==='fast')overview('fixed')},{passive:true});

function enter(){
 resumeSample=0;active=true;clearTimeout(releaseTimer);clearTimeout(deepSleep);previous=[];
 body.classList.add('on-visit');document.dispatchEvent(new Event('kotto:visit'));
 if(optical.contains(document.activeElement))el('#mh').focus({preventScroll:true});
 optical.inert=true;stage.inert=body.classList.contains('on-search');stage.style.visibility='visible';
 theme.content='#07131c';resume();
}
function leave(){
 previousSeam=-1;active=false;plates.release();overview('');fastExitUntil=0;current=-1;lastTime=-1;previous=[];
 if(reel){reel.freeze(true);reel.cancel();reel.cue=-1}
 releaseSoon();
 body.classList.remove('on-visit');optical.style.removeProperty('--hinge-ink');
 optical.inert=false;stage.inert=true;stage.style.visibility='hidden';stage.style.transform='';
 if(!body.classList.contains('on-search'))theme.content='#161310';
 document.dispatchEvent(new Event('kotto:visit'));
}
function measure(){
 width=stage.offsetWidth;height=stage.offsetHeight;
 at=section.getBoundingClientRect().top+scrollY;
 travel=section.offsetHeight-height*(root.classList.contains('search-live')?2:1);
}
let previousSeam=-1;
function paint(t){
 if(!live||!active||t===lastTime)return;
 lastTime=t;
 const seam=range(t,-.072,-.002);
 if(t<0||previousSeam!==1){
  optical.style.setProperty('--hinge-ink',1-range(t,-.091,-.067));
  paper.style.clipPath=seam>=1?'none':'inset(0 '+(100-100*seam)+'% 0 0)';
 }
 previousSeam=seam;
  // Keep fractional wheel and rubber-band ticks from replaying a cut.
 const candidate=pageAt(t);
 const boundary=starts[Math.max(candidate,current)];
 const i=Math.abs(candidate-current)===1&&current>=0&&Math.abs(t-boundary)*travel<9?current:candidate;
 select(i);readSpeed(t,performance.now());
 plates.update(i,t,width,height,phone.matches,!!mode);
 pages[0].style.opacity=range(t,-.027,.018);
 pages[7].style.opacity=1-range(t,.95,.994);
 if(i===7){
  if(reel?.cue===7){
   // A visitor who resumes scrolling early brings the final plate forward.
   reel.floor=Math.max(reel.floor,334+Math.floor(48*range(t,.924,.978)));
   if(t>=.978)reel.land();
  }
  section.dataset.visit=t===1?'lens':'08';
 }
 // Same angle, scale and highlight at the last film frame and first
 // search frame. This plate stays pinned under the incoming glass.
 const finish=range(t,.978,.999);
 lens.style.visibility=finish>0?'visible':'hidden';lens.style.opacity=finish;
}
function track(self){
 // Size changes are already observed. Reading the sticky area on every
 // scroll after a movie write would synchronously flush the whole document.
 if(!live||!travel)return;
 const y=(self?.scroll?.()??scrollY)-at,t=y/travel;
 if(t>-.39&&t<1.3)warm();
 if(t<=-.091||y>travel+height*.99){
  if(active)leave();
  return;
 }
 if(!active)enter();
 if(!window.v44Viewport)stage.style.transform=y<0?'translate3d(0,'+y+'px,0)':'';
 paint(Math.min(t,1));
}
function jump(i){
 quickUntil=0;
 previous=[];anchorUntil=performance.now()+1170;overview('');
 if(i<0||i>=pages.length){el(i<0?'#hinge':'#search').scrollIntoView({behavior:'smooth'});return}
 scrollTo({top:at+travel*shots[i],behavior:'smooth'});
}
toggle.addEventListener('click',()=>{previous=[];anchorUntil=performance.now()+550;overview(mode?'':'fixed')});
items.forEach((b,i)=>b.addEventListener('click',()=>jump(i+1)));
document.addEventListener('keydown',e=>{
 if(!active||!live||body.classList.contains('on-search')||el('dialog[open]')||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey)return;
 if(e.key==='Escape'&&mode){overview('');return}
 if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.target.closest('input,textarea,select,[contenteditable]'))return;
 e.preventDefault();jump(current+(e.key==='ArrowRight'?1:-1));
});
function resize(){
 if(!live||width===stage.offsetWidth&&height===stage.offsetHeight)return;
 const position=lastTime;
 const preserve=active&&!body.classList.contains('on-search')&&width!==stage.offsetWidth;
 measure();
 if(!window.v44Position?.active&&preserve&&position>=0&&position<=1)scrollTo({top:at+position*travel,behavior:'instant'});
 if(reel&&active&&!layered(current)){reel.cancel();reel.cue=-1;current=-1}
 fastExitUntil=0;lastTime=-1;previous=[];route?.refresh();track();
}
const observer=new ResizeObserver(resize);
function enable(){
 root.classList.add('visit-live');live=true;stage.inert=true;measure();
 route=ScrollTrigger.create({
  id:'02c-visit',trigger:section,start:'top 265%',end:'bottom top',
  onUpdate:track,onLeave:track,onLeaveBack:track,onEnter:track,onEnterBack:track,
  onRefresh:()=>{if(live&&width===stage.offsetWidth&&height===stage.offsetHeight){measure();track()}}
 });
 approach.observe(section);observer.observe(stage);track();
}
function disable(){
 approach.disconnect();near=false;observer.disconnect();route?.kill();if(active)leave();
 plates.release();unload();master=null;live=false;guide.hidden=true;typography?.revert();typography=null;
 root.classList.remove('visit-live');stage.inert=false;
 for(const target of [stage,paper,film,lens,...pages])target.removeAttribute('style');
}
function readBar(){
 if(live)return;
 const box=section.getBoundingClientRect();
 body.classList.toggle('spread-reading',box.top<55&&box.bottom>75);
}
function configure(){
 // A landscape browser bar can cross 340px while all the pinned frames
 // keep their original height. Keep the visit and search in the same mode.
 const vp=window.v44Viewport;
 const fits=vp?innerWidth>=310&&vp.frame>=340:space.matches;
 const enabled=fits&&!root.classList.contains('quiet');
 if(enabled){window.removeEventListener('scroll',readBar);body.classList.remove('spread-reading')}
 else window.addEventListener('scroll',readBar,{passive:true});
 if(enabled===live){readBar();return}
 const r=section.getBoundingClientRect();
 const restore=live?active&&!body.classList.contains('on-search'):r.top<=0&&r.bottom>innerHeight*.4;
 const index=live?pageAt(lastTime):Math.max(0,pages.findLastIndex(p=>p.getBoundingClientRect().top<=innerHeight*.45));
 document.dispatchEvent(new Event('kotto:before-visit-layout'));
 if(enabled)enable();else disable();
 if(restore&&!window.v44Position?.active){
  if(enabled)scrollTo({top:at+travel*shots[index],behavior:'instant'});
  else pages[index].scrollIntoView({block:'start',behavior:'instant'});
 }
 ScrollTrigger.refresh();readBar();
}
function anchor(){
 const i=pages.findIndex(p=>'#'+p.dataset.target===location.hash);
 if(i<0)return;
 previous=[];anchorUntil=performance.now()+400;
 const target=live?el(location.hash):pages[i];
 target.scrollIntoView({behavior:'instant',block:'start'});track();
}
new MutationObserver(resume).observe(menu,{attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',()=>{if(document.hidden)player.pause();resume()});
document.addEventListener('kotto:search',resume);
document.addEventListener('kotto:motion',configure);
root.classList.add('visit-ready');
window.addEventListener('pageshow',()=>{track();resume()});
window.addEventListener('pagehide',()=>{reel?.freeze(true);plates.freeze(true);player.pause()});
window.addEventListener('hashchange',anchor);
document.addEventListener('DOMContentLoaded',()=>{
 if(performance.getEntriesByType('navigation')[0]?.type!=='back_forward')anchor();
},{once:true});
if(window.v44Viewport)document.addEventListener('v44:viewport',()=>requestAnimationFrame(configure));
else space.addEventListener('change',configure);
configure();


})();
