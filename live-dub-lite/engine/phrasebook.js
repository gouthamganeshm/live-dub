// Short lines that films are full of, written by hand the way friends in Mysuru and Bengaluru say them.
// A translator gets exactly these wrong, because they do not mean what their words say.
// english / other english = to a friend | politely, or to several people

const BOOK = `
hi / hey / hey there = ಹಾಯ್
hello = ಹಲೋ
good morning = ಗುಡ್ ಮಾರ್ನಿಂಗ್
good night = ಗುಡ್ ನೈಟ್
good evening = ಗುಡ್ ಈವ್ನಿಂಗ್
bye / goodbye / bye bye = ಬಾಯ್
see you / see you later / see ya = ಆಮೇಲೆ ಸಿಗೋಣ
see you tomorrow = ನಾಳೆ ಸಿಗೋಣ
how are you / how you doing / how are you doing = ಹೇಗಿದ್ಯಾ? | ಹೇಗಿದ್ದೀರಾ?
how have you been = ಹೇಗಿದ್ದೆ ಇಷ್ಟ್ ದಿನ? | ಹೇಗಿದ್ರಿ ಇಷ್ಟ್ ದಿನ?
i'm fine / i'm good / i'm okay / i'm ok / i'm all right / i'm alright = ಚೆನ್ನಾಗಿದ್ದೀನಿ
are you okay / are you ok / are you all right / are you alright / you okay / you ok / you all right / you alright = ನೀನ್ ಚೆನ್ನಾಗಿದ್ಯಾ? | ನೀವ್ ಚೆನ್ನಾಗಿದ್ದೀರಾ?
nice to meet you = ನಿನ್ನ ಭೇಟಿ ಆಗಿ ಖುಷಿ ಆಯ್ತು | ನಿಮ್ಮನ್ನ ಭೇಟಿ ಆಗಿ ಖುಷಿ ಆಯ್ತು
yes / yeah / yep / yup = ಹೂಂ
no / nope / nah = ಇಲ್ಲ
no no / no no no = ಇಲ್ಲ, ಇಲ್ಲ
no way = ಚಾನ್ಸೇ ಇಲ್ಲ
okay / ok / all right / alright = ಸರಿ
okay okay / ok ok / all right all right = ಸರಿ, ಸರಿ
fine = ಸರಿ ಬಿಡು | ಸರಿ ಬಿಡಿ
sure = ಆಯ್ತು
of course / sure thing / certainly = ಖಂಡಿತ
of course not = ಇಲ್ಲಪ್ಪ
absolutely / definitely = ಪಕ್ಕಾ
exactly = ಅದೇ ಮತ್ತೆ
right / that's right / you're right / you are right = ಸರಿಯಾಗ್ ಹೇಳ್ದೆ | ಸರಿಯಾಗ್ ಹೇಳಿದ್ರಿ
sure i'm right / of course i'm right = ನಾನ್ ಹೇಳೋದೇ ಸರಿ
i guess / i guess so / i think so = ಹಂಗೇ ಅನ್ಸುತ್ತೆ
i guess that's right / i guess you're right = ಸರಿ ಅನ್ಸುತ್ತೆ
i don't think so = ನಂಗ್ ಹಂಗ್ ಅನ್ಸಲ್ಲ
i hope so = ಹಂಗೇ ಆಗ್ಲಿ
i know = ಗೊತ್ತು
i know that = ಅದ್ ನಂಗೊತ್ತು
i don't know / i dunno / dunno = ಗೊತ್ತಿಲ್ಲ
how should i know / how would i know = ನಂಗ್ ಹೆಂಗ್ ಗೊತ್ತಿರುತ್ತೆ?
you know / you know what = ಗೊತ್ತಾ
i see = ಓ, ಹಂಗಾ
i understand / got it / i got it / i get it / understood = ಗೊತ್ತಾಯ್ತು
do you understand / you understand / got it? = ಅರ್ಥ ಆಯ್ತಾ?
i don't understand / i don't get it = ನಂಗ್ ಅರ್ಥ ಆಗ್ತಿಲ್ಲ
really / is that so / is that right / oh really = ಹೌದಾ?
seriously / are you serious / you serious / are you for real / for real = ಸೀರಿಯಸ್ಸಾಗಾ?
wait seriously = ಏಯ್, ನಿಜ್ವಾಗ್ಲೂ?
are you kidding me / are you kidding / you're kidding / you're kidding me / you gotta be kidding me / you've got to be kidding me / you must be joking / are you joking = ತಮಾಷೆ ಮಾಡ್ತಿದ್ಯಾ? | ತಮಾಷೆ ಮಾಡ್ತಿದ್ದೀರಾ?
i'm kidding / just kidding / i'm just kidding / i was kidding = ಸುಮ್ನೆ ತಮಾಷೆಗ್ ಅಂದೆ
i'm serious / i mean it = ಸೀರಿಯಸ್ಸಾಗ್ ಹೇಳ್ತಿದ್ದೀನಿ
what = ಏನು?
what's that / what is that / what's this / what is this = ಏನಿದು?
what is it = ಏನು?
what's up / what's going on / what is going on / what's happening / what is happening = ಏನ್ ನಡೀತಿದೆ?
what happened / what's wrong / what is wrong / what's the matter / what is the matter = ಏನಾಯ್ತು?
what's the matter with you / what is the matter with you / what's wrong with you / what is wrong with you = ಏನಾಗಿದೆ ನಿಂಗೆ? | ಏನಾಗಿದೆ ನಿಮ್ಗೆ?
what do you mean / what's that supposed to mean / what do you mean by that = ಏನ್ ಹಂಗಂದ್ರೆ?
what are you doing = ಏನ್ ಮಾಡ್ತಿದ್ಯಾ? | ಏನ್ ಮಾಡ್ತಿದ್ದೀರಾ?
what are you doing here = ನೀನ್ ಇಲ್ಲೇನ್ ಮಾಡ್ತಿದ್ಯಾ? | ನೀವ್ ಇಲ್ಲೇನ್ ಮಾಡ್ತಿದ್ದೀರಾ?
what are you talking about = ಏನ್ ಹೇಳ್ತಿದ್ಯಾ ನೀನು? | ಏನ್ ಹೇಳ್ತಿದ್ದೀರಾ ನೀವು?
i don't know what you're talking about = ನೀನ್ ಏನ್ ಹೇಳ್ತಿದ್ಯಾ ಅಂತ ನಂಗ್ ಗೊತ್ತಾಗ್ತಿಲ್ಲ | ನೀವ್ ಏನ್ ಹೇಳ್ತಿದ್ದೀರಾ ಅಂತ ನಂಗ್ ಗೊತ್ತಾಗ್ತಿಲ್ಲ
what do you want = ಏನ್ ಬೇಕು ನಿಂಗೆ? | ಏನ್ ಬೇಕು ನಿಮ್ಗೆ?
what do you want me to do = ನಾನೇನ್ ಮಾಡ್ಲಿ ಹೇಳು? | ನಾನೇನ್ ಮಾಡ್ಲಿ ಹೇಳಿ?
what do you think = ನಿಂಗೇನ್ ಅನ್ಸುತ್ತೆ? | ನಿಮ್ಗೇನ್ ಅನ್ಸುತ್ತೆ?
what did you say = ಏನಂದೆ? | ಏನಂದ್ರಿ?
what's your name / what is your name = ನಿನ್ ಹೆಸ್ರೇನು? | ನಿಮ್ ಹೆಸ್ರೇನು?
what time is it = ಟೈಮ್ ಎಷ್ಟು?
what the hell / what the heck / what the fuck = ಏನಿದು ಛೇ
what the hell is this = ಏನಿದು ಕರ್ಮ
what the hell is going on = ಇಲ್ಲೇನ್ ನಡೀತಿದೆ?
so what = ಅದಕ್ಕೇನೀಗ?
now what / then what / what now = ಆಮೇಲೆ?
who = ಯಾರು?
who is it / who's there / who's that / who is that = ಯಾರದು?
who are you = ಯಾರ್ ನೀನು? | ಯಾರ್ ನೀವು?
where = ಎಲ್ಲಿ?
where are you = ಎಲ್ಲಿದ್ಯಾ? | ಎಲ್ಲಿದ್ದೀರಾ?
where are you going = ಎಲ್ಲಿಗ್ ಹೋಗ್ತಿದ್ಯಾ? | ಎಲ್ಲಿಗ್ ಹೋಗ್ತಿದ್ದೀರಾ?
where were you / where have you been = ಎಲ್ಲಿದ್ದೆ ಇಷ್ಟೊತ್ತು? | ಎಲ್ಲಿದ್ರಿ ಇಷ್ಟೊತ್ತು?
where is he = ಅವ್ನೆಲ್ಲಿ?
where is she = ಅವ್ಳೆಲ್ಲಿ?
when = ಯಾವಾಗ?
why = ಯಾಕೆ?
why not = ಯಾಕಾಗ್ಬಾರ್ದು?
how = ಹೆಂಗೆ?
how come = ಅದ್ಹೆಂಗೆ?
how much = ಎಷ್ಟು?
says who = ಯಾರ್ ಹೇಳಿದ್ದು?
whatever = ಏನಾದ್ರೂ ಮಾಡ್ಕೋ | ಏನಾದ್ರೂ ಮಾಡ್ಕೊಳ್ಳಿ
never mind / nevermind / forget it / forget about it = ಹೋಗ್ಲಿ ಬಿಡು | ಹೋಗ್ಲಿ ಬಿಡಿ
it doesn't matter / doesn't matter / no problem / no worries / it's nothing = ಪರ್ವಾಗಿಲ್ಲ
it's okay / it's ok / that's okay / it's all right / it's alright / it's fine / that's fine = ಪರ್ವಾಗಿಲ್ಲ ಬಿಡು | ಪರ್ವಾಗಿಲ್ಲ ಬಿಡಿ
don't worry / don't worry about it = ತಲೆ ಕೆಡಿಸ್ಕೋಬೇಡ | ತಲೆ ಕೆಡಿಸ್ಕೋಬೇಡಿ
relax / calm down / take it easy = ಸ್ವಲ್ಪ ಸಮಾಧಾನ ಮಾಡ್ಕೋ | ಸ್ವಲ್ಪ ಸಮಾಧಾನ ಮಾಡ್ಕೊಳ್ಳಿ
sorry / i'm sorry / i am sorry / i'm so sorry = ಸಾರಿ
excuse me / pardon me = ಎಕ್ಸ್‌ಕ್ಯೂಸ್ ಮಿ
thanks / thank you / thanks a lot / thank you so much / thank you very much = ಥ್ಯಾಂಕ್ಸ್
thank god / thank goodness = ಸದ್ಯ, ದೇವ್ರು ದೊಡ್ಡೋನು
you're welcome = ಅಯ್ಯೋ, ಅದ್ರಲ್ಲೇನಿದೆ
please = ಪ್ಲೀಸ್
congratulations / congrats = ಕಂಗ್ರಾಟ್ಸ್
good luck = ಆಲ್ ದಿ ಬೆಸ್ಟ್
come on = ಬಾ, ಬಾ | ಬನ್ನಿ, ಬನ್ನಿ
oh come on / aw come on = ಅಯ್ಯೋ, ಹಂಗಲ್ಲ
come here = ಬಾ ಇಲ್ಲಿ | ಬನ್ನಿ ಇಲ್ಲಿ
come in = ಒಳಗ್ ಬಾ | ಒಳಗ್ ಬನ್ನಿ
come back = ವಾಪಸ್ ಬಾ | ವಾಪಸ್ ಬನ್ನಿ
come with me = ನನ್ ಜೊತೆ ಬಾ | ನನ್ ಜೊತೆ ಬನ್ನಿ
let's go / let's get going / come on let's go = ಹೋಗೋಣ ನಡಿ | ಹೋಗೋಣ ನಡೀರಿ
let's get out of here / come on let's get out of here = ಮೊದ್ಲು ಇಲ್ಲಿಂದ ಹೋಗೋಣ ನಡಿ | ಮೊದ್ಲು ಇಲ್ಲಿಂದ ಹೋಗೋಣ ನಡೀರಿ
go / go go / go go go = ಹೋಗ್, ಹೋಗ್ | ಹೋಗಿ, ಹೋಗಿ
go away / get lost = ಹೋಗಾಚೆ | ಹೋಗಿ ಆಚೆ
go ahead = ಮುಂದುವರ್ಸು | ಮುಂದುವರ್ಸಿ
get out / get out of here = ಆಚೆ ಹೋಗು | ಆಚೆ ಹೋಗಿ
hurry up / hurry / quick / quickly = ಬೇಗ, ಬೇಗ
wait / wait a minute / wait a second / hold on / hang on / just a minute / one second / just a second = ಒಂದ್ ನಿಮ್ಷ ಇರು | ಒಂದ್ ನಿಮ್ಷ ಇರಿ
wait for me = ನನ್ಗೋಸ್ಕರ ಕಾಯಿ | ನನ್ಗೋಸ್ಕರ ಕಾಯಿರಿ
stop / stop it / cut it out / knock it off = ಸಾಕ್ ನಿಲ್ಸು | ಸಾಕ್ ನಿಲ್ಸಿ
enough / that's enough = ಸಾಕು
shut up = ಬಾಯ್ಮುಚ್ಚು | ಬಾಯ್ಮುಚ್ಚಿ
be quiet / quiet = ಸ್ವಲ್ಪ ಸುಮ್ನಿರು | ಸ್ವಲ್ಪ ಸುಮ್ನಿರಿ
listen / listen to me = ಇಲ್ಲಿ ಕೇಳು | ಇಲ್ಲಿ ಕೇಳಿ
look / look at this = ಇಲ್ನೋಡು | ಇಲ್ನೋಡಿ
look at that = ಅಲ್ನೋಡು | ಅಲ್ನೋಡಿ
look at me = ನನ್ ಕಡೆ ನೋಡು | ನನ್ ಕಡೆ ನೋಡಿ
look out / watch out / be careful / careful = ಹುಷಾರು
let me see = ಎಲ್ಲಿ, ನೋಡೋಣ
let me go / let go of me / let go = ಬಿಡು ನನ್ನ | ಬಿಡಿ ನನ್ನ
let me think = ಸ್ವಲ್ಪ ಯೋಚ್ನೆ ಮಾಡ್ತೀನಿ ಇರು | ಸ್ವಲ್ಪ ಯೋಚ್ನೆ ಮಾಡ್ತೀನಿ ಇರಿ
leave me alone = ನನ್ ಪಾಡಿಗ್ ನನ್ನ ಬಿಡು | ನನ್ ಪಾಡಿಗ್ ನನ್ನ ಬಿಡಿ
don't touch me = ನನ್ನ ಮುಟ್ಬೇಡ | ನನ್ನ ಮುಟ್ಬೇಡಿ
don't move = ಅಲ್ಲಾಡ್ಬೇಡ | ಅಲ್ಲಾಡ್ಬೇಡಿ
don't do that / don't do it = ಹಂಗ್ ಮಾಡ್ಬೇಡ | ಹಂಗ್ ಮಾಡ್ಬೇಡಿ
don't cry / don't cry please / please don't cry = ಅಳ್ಬೇಡ, ಪ್ಲೀಸ್ | ಅಳ್ಬೇಡಿ, ಪ್ಲೀಸ್
don't be silly / don't be stupid / don't be ridiculous = ಹುಚ್ಚುಚ್ಚಾಗ್ ಆಡ್ಬೇಡ | ಹುಚ್ಚುಚ್ಚಾಗ್ ಆಡ್ಬೇಡಿ
sit down / have a seat / take a seat = ಕೂತ್ಕೋ | ಕೂತ್ಕೊಳ್ಳಿ
stand up / get up = ಎದ್ದೇಳು | ಎದ್ದೇಳಿ
wake up = ಏಳು, ಎದ್ದೇಳು | ಎದ್ದೇಳಿ
run = ಓಡು, ಓಡು | ಓಡಿ, ಓಡಿ
help / help me = ಹೆಲ್ಪ್ ಮಾಡಿ ಯಾರಾದ್ರೂ
give me a break = ಸಾಕ್ ಬಿಡಪ್ಪ
tell me = ಹೇಳು | ಹೇಳಿ
tell me about it = ಅಯ್ಯೋ, ಅದನ್ನ ಕೇಳ್ಲೇಬೇಡ | ಅಯ್ಯೋ, ಅದನ್ನ ಕೇಳ್ಲೇಬೇಡಿ
trust me / believe me = ನನ್ನ ನಂಬು | ನನ್ನ ನಂಬಿ
i don't believe it / i can't believe it / unbelievable / i can't believe this = ನಂಬೋಕೇ ಆಗ್ತಿಲ್ಲ
i don't believe you = ನಿನ್ ಮಾತ್ ನಂಬಲ್ಲ ನಾನು | ನಿಮ್ ಮಾತ್ ನಂಬಲ್ಲ ನಾನು
i don't care / who cares / i couldn't care less = ನಂಗೇನಾಗ್ಬೇಕು
i can't / i can't do it / i can't do this = ನನ್ ಕೈಲಿ ಆಗಲ್ಲ
i'm coming / coming = ಬಂದೆ, ಬಂದೆ
i'm here = ನಾನ್ ಇಲ್ಲೇ ಇದ್ದೀನಿ
i'm hungry = ಹೊಟ್ಟೆ ಹಸೀತಿದೆ
i'm tired = ಸುಸ್ತಾಗಿದೆ
i'm scared / i'm afraid = ಭಯ ಆಗ್ತಿದೆ ನಂಗೆ
i'm leaving / i'm out of here / i'm going / i have to go / i gotta go / i've got to go = ನಾನ್ ಹೊರಟೆ
i'm not going anywhere = ನಾನ್ ಎಲ್ಲಿಗೂ ಹೋಗಲ್ಲ
i'm ready = ನಾನ್ ರೆಡಿ
you're ready / you are ready = ನೀನ್ ರೆಡಿ | ನೀವ್ ರೆಡಿ
are you ready / ready = ರೆಡಿನಾ?
are you sure / you sure = ಪಕ್ಕಾನಾ?
are you crazy / are you out of your mind / are you insane / are you nuts = ತಲೆ ಕೆಟ್ಟಿದ್ಯಾ ನಿಂಗೆ? | ತಲೆ ಕೆಟ್ಟಿದ್ಯಾ ನಿಮ್ಗೆ?
you're crazy / you are crazy / you're insane = ನಿಂಗ್ ತಲೆ ಕೆಟ್ಟಿದೆ | ನಿಮ್ಗ್ ತಲೆ ಕೆಟ್ಟಿದೆ
you're a jerk / what a jerk / you jerk = ಥೂ, ಎಂಥ ಮನುಷ್ಯ ನೀನು
you idiot / you're an idiot / idiot / you're so stupid / you stupid = ಪೆದ್ದ ಕಣೋ ನೀನು
you liar / you're lying / you're a liar / liar = ಸುಳ್ಳು ಹೇಳ್ಬೇಡ | ಸುಳ್ಳು ಹೇಳ್ಬೇಡಿ
shame on you / you should be ashamed / you should be ashamed of yourself = ನಾಚ್ಕೆ ಆಗ್ಬೇಕು ನಿಂಗೆ | ನಾಚ್ಕೆ ಆಗ್ಬೇಕು ನಿಮ್ಗೆ
how dare you = ಎಷ್ಟ್ ಧೈರ್ಯ ನಿಂಗೆ! | ಎಷ್ಟ್ ಧೈರ್ಯ ನಿಮ್ಗೆ!
screw you / go to hell / fuck you / damn you = ಹಾಳಾಗ್ ಹೋಗು
damn / damn it / dammit / shit / crap / oh shit / fuck / oh crap = ಛೇ, ಥತ್
oh my god / my god / oh god / oh my gosh / omg / oh my goodness / oh no = ಅಯ್ಯೋ ದೇವ್ರೇ
wow = ವಾವ್
ouch / ow = ಅಯ್ಯೋ, ಅಮ್ಮಾ
great / awesome / amazing / fantastic / cool / excellent / brilliant / that's great / that's awesome = ಸೂಪರ್
nice / very nice / not bad / it's good / that's good / it's nice / that's nice = ಚೆನ್ನಾಗಿದೆ
take your hands off me / get your hands off me / get off me = ಕೈ ತೆಗಿ ನನ್ ಮೇಲಿಂದ | ಕೈ ತೆಗೀರಿ ನನ್ ಮೇಲಿಂದ
we need to talk / we have to talk = ಸ್ವಲ್ಪ ಮಾತಾಡ್ಬೇಕಿತ್ತು
it's not you it's me = ತಪ್ಪು ನಿಂದಲ್ಲ, ನಂದು | ತಪ್ಪು ನಿಮ್ದಲ್ಲ, ನಂದು
everything is going to be okay / everything's going to be okay / it's going to be okay / it's going to be all right / everything will be fine / it'll be okay = ಎಲ್ಲಾ ಸರಿ ಹೋಗುತ್ತೆ ಬಿಡು | ಎಲ್ಲಾ ಸರಿ ಹೋಗುತ್ತೆ ಬಿಡಿ
can you hear me / do you hear me = ನನ್ ಮಾತು ಕೇಳಿಸ್ತಿದ್ಯಾ?
how much does this cost / how much is this / how much is it / how much does it cost = ಎಷ್ಟಾಗುತ್ತೆ ಇದು?
i'll be right back / i will be right back / be right back = ಈಗ್ ಬಂದೆ
stay here / wait here = ಇಲ್ಲೇ ಇರು | ಇಲ್ಲೇ ಇರಿ
leave it / drop it / let it go = ಬಿಟ್ಬಿಡು | ಬಿಟ್ಬಿಡಿ
it's not worth it / it is not worth it = ಅದೆಲ್ಲ ವೇಸ್ಟು
it's getting late = ಲೇಟ್ ಆಗ್ತಿದೆ
we should go home / let's go home = ಮನೆಗೆ ಹೋಗೋಣ ನಡಿ | ಮನೆಗೆ ಹೋಗೋಣ ನಡೀರಿ
you did the right thing = ಒಳ್ಳೆ ಕೆಲ್ಸ ಮಾಡ್ದೆ | ಒಳ್ಳೆ ಕೆಲ್ಸ ಮಾಡಿದ್ರಿ
i'm sorry for your loss / sorry for your loss / i'm so sorry for your loss = ಕೇಳಿ ತುಂಬಾ ಬೇಜಾರಾಯ್ತು
because i'm happy = ಖುಷಿಗೆ
all right now / okay now / all right then / okay then = ಸರಿ ಈಗ
all systems go / all set / we're all set = ಎಲ್ಲಾ ರೆಡಿ
there she is = ಅಲ್ಲಿದ್ದಾಳೆ ನೋಡು | ಅಲ್ಲಿದ್ದಾಳೆ ನೋಡಿ
there he is = ಅಲ್ಲಿದ್ದಾನೆ ನೋಡು | ಅಲ್ಲಿದ್ದಾನೆ ನೋಡಿ
there they are = ಅಲ್ಲಿದ್ದಾರೆ ನೋಡು | ಅಲ್ಲಿದ್ದಾರೆ ನೋಡಿ
there it is / there you are = ಇಲ್ಲಿದೆ ನೋಡು | ಇಲ್ಲಿದೆ ನೋಡಿ
that's perfect / it's perfect = ಸೂಪರ್
you're a rock star / you are a rock star = ನೀನ್ ಸೂಪರ್ ಸ್ಟಾರ್ | ನೀವ್ ಸೂಪರ್ ಸ್ಟಾರ್
you're late / you are late = ಲೇಟಾಗ್ ಬಂದಿದ್ಯಾ | ಲೇಟಾಗ್ ಬಂದಿದ್ದೀರಾ
i'm late = ಲೇಟಾಯ್ತು ನಂಗೆ
long live the king = ರಾಜನಿಗೆ ಜಯವಾಗಲಿ
perfect = ಪರ್ಫೆಕ್ಟ್
well done / good job / great job / nice work = ಭೇಷ್, ಚೆನ್ನಾಗ್ ಮಾಡ್ದೆ | ಭೇಷ್, ಚೆನ್ನಾಗ್ ಮಾಡಿದ್ರಿ
that's not true / that's a lie = ಅದು ಸುಳ್ಳು
that's not fair / it's not fair = ಇದು ಅನ್ಯಾಯ
that's it = ಅಷ್ಟೇ
that's all = ಅಷ್ಟೇ
that's enough of that = ಸಾಕ್ ಬಿಡು | ಸಾಕ್ ಬಿಡಿ
you always say that = ನೀನ್ ಯಾವಾಗ್ಲೂ ಇದನ್ನೇ ಹೇಳ್ತೀಯ | ನೀವ್ ಯಾವಾಗ್ಲೂ ಇದನ್ನೇ ಹೇಳ್ತೀರ
i told you / i told you so = ನಾನ್ ಹೇಳಿದ್ದೆ ತಾನೇ
told you i would / i told you i would = ಮಾಡ್ತೀನಿ ಅಂತ ಹೇಳಿದ್ದೆ ತಾನೇ
be honest / be honest with me / tell me the truth / tell the truth = ನಿಜ ಹೇಳು | ನಿಜ ಹೇಳಿ
i promise = ಪ್ರಾಮಿಸ್
i swear = ದೇವ್ರಾಣೆ
i love you = ಐ ಲವ್ ಯು
i love you too / love you too = ಐ ಲವ್ ಯು ಟೂ
i love it = ನಂಗ್ ಸಖತ್ ಇಷ್ಟ ಆಯ್ತು
i hate you = ನಿನ್ನ ಕಂಡ್ರೆ ಆಗಲ್ಲ ನಂಗೆ | ನಿಮ್ಮನ್ನ ಕಂಡ್ರೆ ಆಗಲ್ಲ ನಂಗೆ
i miss you / i missed you = ನಿನ್ನ ತುಂಬಾ ಮಿಸ್ ಮಾಡ್ಕೊಂಡೆ | ನಿಮ್ಮನ್ನ ತುಂಬಾ ಮಿಸ್ ಮಾಡ್ಕೊಂಡೆ
marry me / will you marry me = ನನ್ನ ಮದ್ವೆ ಆಗ್ತೀಯಾ? | ನನ್ನ ಮದ್ವೆ ಆಗ್ತೀರಾ?
we're done / we are done / it's over / it's over between us = ಮುಗೀತು, ಇನ್ನೇನೂ ಇಲ್ಲ
he's dead / he is dead = ಅವ್ನು ಸತ್ತೋಗಿದ್ದಾನೆ
she's dead / she is dead = ಅವ್ಳು ಸತ್ತೋಗಿದ್ದಾಳೆ
i'm not guilty = ನಾನ್ ತಪ್ಪ್ ಮಾಡಿಲ್ಲ
it was an accident = ಅದು ಆಕ್ಸಿಡೆಂಟ್, ಬೇಕು ಅಂತ ಮಾಡಿದ್ದಲ್ಲ
it's not my fault / it wasn't my fault = ಅದು ನನ್ ತಪ್ಪಲ್ಲ
it's your fault = ಇದೆಲ್ಲ ನಿನ್ ತಪ್ಪು | ಇದೆಲ್ಲ ನಿಮ್ ತಪ್ಪು
my bad = ನಂದೇ ತಪ್ಪು
i didn't do it / i didn't do anything = ನಾನೇನೂ ಮಾಡಿಲ್ಲ
i didn't mean to / i didn't mean it = ಬೇಕು ಅಂತ ಮಾಡಿಲ್ಲ
i didn't mean to make you cry = ನಿನ್ನ ಅಳಿಸ್ಬೇಕು ಅಂತ ಇರ್ಲಿಲ್ಲ | ನಿಮ್ಮನ್ನ ಅಳಿಸ್ಬೇಕು ಅಂತ ಇರ್ಲಿಲ್ಲ
i was worried about you = ನಿನ್ ಬಗ್ಗೆ ಯೋಚ್ನೆ ಆಗಿತ್ತು ನಂಗೆ | ನಿಮ್ ಬಗ್ಗೆ ಯೋಚ್ನೆ ಆಗಿತ್ತು ನಂಗೆ
i have an idea / i've got an idea = ಒಂದ್ ಐಡಿಯಾ ಇದೆ
good idea / that's a good idea = ಒಳ್ಳೆ ಐಡಿಯಾ
you look great / you look good / you look beautiful = ಸಖತ್ ಕಾಣ್ತಿದ್ಯಾ | ಸಖತ್ ಕಾಣ್ತಿದ್ದೀರಾ
i look like a mess / i'm a mess = ನನ್ ಅವತಾರ ನೋಡೋಕಾಗಲ್ಲ
long time no see = ಎಷ್ಟ್ ದಿನ ಆಯ್ತು ನೋಡಿ
long story = ದೊಡ್ಡ್ ಕಥೆ ಅದು
mind your own business / none of your business / it's none of your business = ನಿನ್ ಕೆಲ್ಸ ನೋಡ್ಕೋ | ನಿಮ್ ಕೆಲ್ಸ ನೋಡ್ಕೊಳ್ಳಿ
welcome back to the channel / welcome back to my channel / welcome to my channel / welcome to the channel = ನಮ್ ಚಾನೆಲ್‌ಗೆ ಎಲ್ರಿಗೂ ಸ್ವಾಗತ
welcome back = ಮತ್ತೆ ಸ್ವಾಗತ
welcome = ಸ್ವಾಗತ
thanks for watching / thank you for watching = ವಿಡಿಯೋ ನೋಡಿದ್ದಕ್ಕೆ ಥ್ಯಾಂಕ್ಸ್
let's get started / let's start / let's begin = ಶುರು ಮಾಡೋಣ
let's do it / let's do this = ಮಾಡೇ ಬಿಡೋಣ
here you go / here you are / here it is = ತಗೋ | ತಗೊಳ್ಳಿ
here we go = ಶುರು ಆಯ್ತು
there you go = ಹಾಂ, ಹಂಗೇ
of course i remember it / of course i remember = ನೆನಪಿಲ್ದೆ ಇರುತ್ತಾ?
me too = ನಂಗೂ ಅಷ್ಟೇ
me neither = ನಂಗೂ ಇಲ್ಲ
same here = ನಂದೂ ಅದೇ ಕಥೆ
nothing = ಏನಿಲ್ಲ
nobody / no one = ಯಾರೂ ಇಲ್ಲ
never = ಯಾವತ್ತೂ ಇಲ್ಲ
maybe / perhaps = ಇರ್ಬೋದು
probably = ಬಹುಶ ಹಂಗೇ
not yet = ಇನ್ನೂ ಇಲ್ಲ
not now = ಈಗ್ ಬೇಡ
not really = ಹಂಗೇನಿಲ್ಲ
not at all = ಇಲ್ವೇ ಇಲ್ಲ
again = ಮತ್ತೆ?
nonsense / bullshit / rubbish = ಏನ್ ಸುಮ್ಸುಮ್ನೆ
well = ಹೂಂ
anyway = ಹೋಗ್ಲಿ ಬಿಡು | ಹೋಗ್ಲಿ ಬಿಡಿ
`;

const plain = (text) => text.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();

const phrases = new Map();
for (const row of BOOK.replace(/\u200c/g, '').trim().split('\n')) {
  const [english, kannada] = row.split(' = ');
  const [friend, polite = friend] = kannada.split(' | ');
  for (const one of english.split(' / ')) phrases.set(plain(one), { friend, polite });
}

/** 240 million -> 24 crore: large numbers the way India counts them. */
const inCrores = (all, number, size) => {
  const lakhs = Number(number.replaceAll(',', '')) * { million: 10, billion: 1e4, trillion: 1e7 }[size.toLowerCase()];
  const [count, name] = lakhs >= 100 ? [lakhs / 100, 'crore'] : [lakhs, 'lakh'];
  return count >= 1 && Math.abs(count * 10 - Math.round(count * 10)) < 1e-6 ? `${Math.round(count * 10) / 10} ${name}` : all;
};

// Before the translator sees a line: what is meant, in words it knows.
const MEANT = [
  [/\b(\d[\d,]*(?:\.\d+)?)[ -](million|billion|trillion)\b/gi, inCrores], [/\b(?:24|twenty[- ]four)(?: ?[x\/-] ?| by | )(?:7|seven)\b/gi, 'day and night'], [/\bCOVID(?:-| )?(?:19|nineteen)\b/gi, 'Covid'],
  [/\b(\d{1,2})[,.] ?(\d{1,2})(?=,? (?:I\b|years?\b|days?\b|hours?\b|minutes?\b|times?\b|people\b))/g, (all, from, to) => (+to === +from + 1 ? `${from} or ${to}` : all)], [/\bused to like (?=(?:break|do|go|play|say|get|make|throw|think|run|sit)\b)/g, 'used to '], [/\bbreak stuff\b/g, 'break things'], [/\bmaintain (?:my|your|his|her|our|their) cool\b/g, 'stay calm'],
  [/\bwhat I think (?=is(?: not|n't)\b)/gi, 'my opinion '], [/\bwhat you think (?=is(?: not|n't)\b)/gi, 'your opinion '], [/\b(he|she|it)'s got\b/gi, '$1 has'],
  [/\b(his|her|my|your|their) hair (?:is|was) combed\b/g, '$1 hair is neat'], [/\byourself (becomes|gets|grows|is)\b/g, 'your ego $1'], [/\bpay (?=fancy|good|nice|clean)/g, 'very '],
  [/\b(?:an? )?((?:very,? |so |really |quite )*)impulsive (kid|child|boy|girl|person|man|woman)\b/g, 'a $2 who did things without thinking'], [/\bthrow (?:a lot of |a |big |many )*tantrums?\b/g, 'get very angry'], [/\bthrew (?:a lot of |a |big |many )*tantrums?\b/g, 'got very angry'], [/\bthrowing (?:a lot of |a |big |many )*tantrums?\b/g, 'getting very angry'], [/\bkeep (?:my|your|his|her|our|their) cool\b/g, 'stay calm'], [/\b(?:a lot|so much|lots|too much)(?: of stakes)?(?: is| was)? (?:on the line|at stake)\b/g, 'a lot depends on it'],
  [/\b(?:In)?(?:terpol|trapol|terpole)\b/gi, 'Interpol'], [/\b(mountain) rages\b/g, '$1 ranges'], [/^France, (?!(?:a|an|which|where|who|whose|on|once|like|for|home|too)\b|the (?!Indian)|(?!I\b|India)[A-Z]\w*(?:,| and\b))/, 'Friends, '], [/(?<=^(?=.*\belection).*)\belectrons\b/gi, 'electors'], [/\bcapital,? Billy\b/, 'capital, Delhi'], [/\bKum[bh]{0,2} ?mel+a?h?\b/gi, 'Kumbh Mela'], [/\bmost popular state\b/g, 'most populous state'], [/\bPolish(?= (?:personnel|forces?|officers?|stations?|departments?|chief|man|men)\b)/g, 'police'], [/\bUtah(?= Pradesh)/g, 'Uttar'], [/\b(\w{3,}ing), (?=(?:what|it|them|him|us)\b)/g, '$1 '], [/\b(not just|not only|but are|but is), (?=\w)/g, '$1 '], [/^(And|But|So), (?=\w)/, '$1 '],
  [/\b(relaxing|calming|soothing) and grounding\b/gi, '$1, and it settles my mind'], [/\b(?:a|still a) work in progress\b/gi, 'not finished yet'], [/\b(my|your|him|her|them|our)( younger)? self\b/gi, (all, whose, young) => (young ? `${{ my: 'myself', your: 'yourself' }[whose.toLowerCase()] ?? `${whose}self`} as a small child` : all)], [/\binclusive (?=view|idea|approach)/gi, 'broad '], [/\b(is|was) (?:rubbish|garbage)\b/gi, '$1 useless'],
  [/\bgonna\b/gi, 'going to'], [/\bwanna\b/gi, 'want to'], [/\bgotta\b/gi, 'have to'], [/\bkinda\b/gi, 'kind of'], [/\bain't\b/gi, "isn't"], [/\blemme\b/gi, 'let me'], [/\bgimme\b/gi, 'give me'], [/\b(?:'cause|cuz|cos)\b/gi, 'because'], [/\by'all\b/gi, 'you all'], [/\bdunno\b/gi, "don't know"],
  [/\b(?:uh|um|er|erm|hmm|mm|ah)\b[,.]?\s*/gi, ''], [/\byou know what,?\s*/gi, ''], [/, you know\b/gi, ''], [/\bI mean,\s*/gi, ''], [/\bWell,\s*/g, ''], [/\b(?:like), (?=\w)/gi, ''],
  [/\bI wish (you|he|she|they|we|I) hadn't\b/gi, '$1 should not have'], [/\bI wish (you|he|she|they|we) (?:would|could)\b/gi, '$1 should'], [/\bI wish I (?:could|had)\b/gi, 'I want to'],
  [/\b(I|you|we|they)(?:'ve| have) got (?=an? |some |no |the )/gi, '$1 have '], [/\b(he|she|it)(?:'s| has) got (?=an? |some |no |the )/gi, '$1 has '],
  [/\bcall(ed|ing)? (you|me|him|her|them|us)\b(?! (?:a|an|the)\b)/gi, (all, e = '', who) => `phone${{ ed: 'd', ing: '' }[e] ?? ''} ${who}`.replace(/^phone (?=\w+$)/, e === 'ing' ? 'phoning ' : 'phone ')], [/\bcall back\b/gi, 'phone back'], [/\bphone (?:was|is) dead\b/gi, 'phone was switched off'], [/\bphone died\b/gi, 'phone was switched off'], [/\bdon't you dare\b/gi, "don't"], [/\bquit(?= (?:my|the|your|his|her|this) job)/gi, 'left'], [/\bbattery died\b/gi, 'battery was finished'],
  [/\bhalf past (\w+)\b/gi, '$1 thirty'], [/\ba pain in the neck\b/gi, 'a big headache'], [/\bpiece of cake\b/gi, 'very easy'], [/\bmake(s)? sense\b/gi, 'seem$1 right'], [/\bfigure(d)? out\b/gi, (all, d) => (d ? 'understood' : 'understand')], [/\bfreak(ing|ed)? out\b/gi, (all, e) => ({ ing: 'getting scared', ed: 'got scared' }[e] ?? 'get scared')],
  [/\bscrew(ed)? up\b/gi, (all, d) => (d ? 'made a mistake' : 'make a mistake')], [/\bmess(ed)? up\b/gi, (all, d) => (d ? 'spoiled' : 'spoil')], [/\bhang out\b/gi, 'spend time'], [/\bshow up\b/gi, 'come'], [/\bshowed up\b/gi, 'came'], [/\bbroke up\b/gi, 'separated'], [/\bbreak up\b/gi, 'separate'], [/\bpass(ed)? away\b/gi, (all, d) => (d ? 'died' : 'die')],
  [/\bchange my mind\b/gi, 'change my decision'], [/\bout of your mind\b/gi, 'mad'], [/\bright now\b/gi, 'now'], [/\ba couple of\b/gi, 'two or three'], [/\ba bunch of\b/gi, 'many'], [/\bpiss(?:ed)? off\b/gi, 'angry'], [/\b(?:the hell|the heck|the fuck|fucking|goddamn|damn|bloody|freaking)\b\s*/gi, ''], [/\bbeat it\b/gi, 'go away'],
  [/\bhaven't anything\b/gi, "don't have anything"], [/\bdo you have any idea\b/gi, 'do you know'], [/\bno idea\b/gi, "don't know"], [/\bon the way\b/gi, 'coming'], [/\bdeal with\b/gi, 'handle'], [/\bnever cried before\b/gi, 'have not cried until today'],
  [/\bgive (.{2,40}?) an? (?:very |really )?(?:(?:big|huge|warm) (?:hand|round of applause)|round of applause)\b/gi, 'clap loudly for $1'], [/\bgive it up for\b/gi, 'clap loudly for'], [/\bmove on\b/gi, 'go forward'],
  [/^((?:hidden|buried|waiting)\b.* to \w+ them) (?=are\b)/i, '$1, '], [/\bas \w+s go, /gi, ''], [/\b(is|was) a monster\b(?=[.!]|$)/gi, '$1 huge'], [/\b[Ww]e owe (this \w+) to\b/g, '$1 exists because of'],
];

// Of a respected person Kannada says ಅವರು, not ಅವನು: the same word as for several people, so the translator is told "they".
export const RESPECTED = /\b(?!Fiji|Emoji)[A-Z][a-z]{2,}ji\b|\bMahatma\b|\bBuddha\b|\bJesus\b|\b(?:(?:Prime|Chief) Minister|President|Justice|Professor|Swami|Saint|Dr\.?|Mr\.?|Mrs\.?) [A-Z][a-z]/;
const MANY = { is: 'are', "'s": ' are', was: 'were', has: 'have', does: 'do', goes: 'go', says: 'say', "isn't": 'are not', "wasn't": 'were not', "hasn't": 'have not', "doesn't": 'do not', "'d": ' would', "'ll": ' will' };
export const respectfully = (english) =>
  english
    .replace(/\b([Hh]e|[Ss]he)('s) got\b/g, '$1 has')
    .replace(/\b([Hh]e|[Ss]he)\b(?:('s|'d|'ll)\b| ([a-z]+(?:n't|s))\b)?/g, (all, who, short, verb) => (/^[HS]/.test(who) ? 'They' : 'they') + (short ? MANY[short] : verb ? ` ${MANY[verb] ?? verb.replace(/ies$/, 'y').replace(/(?<=sh|ch|x|ss)es$/, '').replace(/(?<=[^su])s$/, '')}` : ''))
    .replace(/\b(?:him|her)self\b/g, 'themselves').replace(/\bhim\b/g, 'them').replace(/\b([Hh])is\b/g, (all, h) => (h === 'H' ? 'Their' : 'their'));

// In films about space some words mean something else: Roman is a telescope there, and a field of view is a picture it takes.
const IN_SPACE = [
  [/\b(?:the )?B?[Rr]oman(?! (?:space |telescope|empire|numeral|god|army|soldier))\b/g, 'the Roman telescope'], [/\b(?:the )?(Hubble|Webb|Euclid|Kepler)(?! (?:space |telescope))\b/g, 'the $1 telescope'],
  [/\bstar ?b[oi]r(?:th|n|e)?\b(?! stars)/gi, 'birth of stars'], [/\bnascent\b/gi, 'newborn'], [/\bbillowing\b/gi, 'waving'], [/\bresolved(?= (?:\d|hundreds|thousands|millions|billions|individual))/gi, 'clearly showed'],
  [/\bfields of view\b/gi, 'pictures'], [/\bfield of view\b/gi, 'picture'], [/\binfrared gaze\b/gi, 'infrared camera'], [/\b(sensitive )?gaze\b/gi, '$1camera'], [/\bgrasp\b/gi, 'grip'], [/\binky (?:backdrop|background)\b/gi, 'dark background'], [/\bat the (?:very )?core\b/gi, 'right in the centre'],
  [/\bp(?:ea|ee)k(s?) (?:out|through)\b/gi, 'come$1 into view'],
];
export const SPACE = /\b(?:galax(?:y|ies)|nebulae?s?|telescopes?|black holes?|stars|planets|cosmos|universe|milky way|astronom\w+|nasa)\b/i;

export const meant = (english, space = false) => [...(space ? IN_SPACE : []), ...MEANT].reduce((text, [from, to]) => text.replace(from, to), english).replace(/\s+/g, ' ').replace(/^\s*([a-z])/, (c) => c.toUpperCase()).trim();

const PEOPLE = {
  sir: 'ಸರ್', "ma'am": 'ಮೇಡಮ್', madam: 'ಮೇಡಮ್', doctor: 'ಡಾಕ್ಟ್ರೇ', officer: 'ಸರ್', honey: 'ಚಿನ್ನ', baby: 'ಚಿನ್ನ', babe: 'ಚಿನ್ನ', darling: 'ಚಿನ್ನ', sweetheart: 'ಬಂಗಾರ', sweetie: 'ಬಂಗಾರ', dear: 'ಬಂಗಾರ', dude: 'ಮಗಾ', bro: 'ಮಗಾ', man: 'ಗುರು', buddy: 'ಮಗಾ', pal: 'ಗುರು', boss: 'ಬಾಸ್',
  dummy: 'ಪೆದ್ದ', idiot: 'ಪೆದ್ದ', stupid: 'ಪೆದ್ದ', silly: 'ಪೆದ್ದ', fool: 'ಪೆದ್ದ',
  guys: 'ಫ್ರೆಂಡ್ಸ್', everyone: 'ಎಲ್ರೂ', everybody: 'ಎಲ್ರೂ', folks: 'ಫ್ರೆಂಡ್ಸ್', mom: 'ಅಮ್ಮಾ', mommy: 'ಅಮ್ಮಾ', mum: 'ಅಮ್ಮಾ', mama: 'ಅಮ್ಮಾ', mother: 'ಅಮ್ಮಾ', dad: 'ಅಪ್ಪಾ', daddy: 'ಅಪ್ಪಾ', papa: 'ಅಪ್ಪಾ', father: 'ಅಪ್ಪಾ', grandma: 'ಅಜ್ಜಿ', grandpa: 'ತಾತ', son: 'ಮಗನೇ', kid: 'ಮರಿ', kids: 'ಮಕ್ಳೇ', brother: 'ಅಣ್ಣ',
};

const mark = (kannada, english) => (/[.?!]$/.test(kannada) ? kannada : kannada + (english.trim().match(/[.?!]$/)?.[0].replace('?', '.') ?? '.'));

/**
 * One English sentence -> { said } when the book knows all of it; else { ask, before, after }: what the translator should
 * still do, and the words of address that go around it.
 */
export function look(sentence, polite, space = false) {
  const pick = (entry) => (polite ? entry.polite : entry.friend);
  const whole = phrases.get(plain(sentence));
  if (whole) return { said: mark(pick(whole), sentence) };
  let rest = sentence.trim().replace(/^(of course|sure|maybe|yes|yeah|no|okay|oh|please)\s+(?=(?:I|you|he|she|we|they|it|don't|do)\b)/i, '$1, ').replace(/^(oh|aw|ah), (?=come on\b)/i, 'oh ');
  let after = '';
  let before = '';
  const last = rest.match(/^(.*\S),\s+(?:my\s+)?([\p{L}']+)([.?!]*)$/u);
  if (last && PEOPLE[last[2].toLowerCase()]) {
    after = PEOPLE[last[2].toLowerCase()];
    rest = last[1] + (last[3] || '.');
  }
  const first = rest.match(/^([\p{L}']+(?: [\p{L}']+){0,2}),\s+(\S.*)$/u);
  if (first) {
    const address = PEOPLE[first[1].toLowerCase()];
    const opening = phrases.get(plain(first[1]));
    if (address || opening) {
      before = address ?? pick(opening).replace(/[.?!]$/, '');
      rest = first[2];
    }
  }
  const called = rest.match(/^(\p{Lu}[\p{L}']+),\s+(.*)$/u);
  const answer = called && !PEOPLE[called[1].toLowerCase()] && phrases.get(plain(called[2]));
  if (answer) return { name: called[1], opening: before, before: '', said: mark(pick(answer), rest) };
  const known = phrases.get(plain(rest));
  if (known) return { said: mark([before, pick(known).replace(/([.?!])$/, after ? '' : '$1')].filter(Boolean).join(', ') + (after ? `, ${after}` : ''), pick(known).endsWith('?') ? '?' : rest).replace(/([^.?!])\.$/, pick(known).endsWith('?') && after ? '$1?' : '$1.') };
  // "You're a jerk, Tom": the book knows the first part, the translator only has to write the name.
  const named = rest.match(/^(.*\S),\s+(\p{Lu}[\p{L}']+)([.?!]*)$/u);
  const saidTo = named && phrases.get(plain(named[1]));
  if (saidTo) return { name: named[2], before: [before, pick(saidTo).replace(/[.?!]$/, '')].filter(Boolean).join(', '), end: /\?$/.test(pick(saidTo)) ? '?' : (named[3] || '.')[0] };
  return { ask: meant(rest, space), before, after };
}

export const POLITE = /\b(?:sir|ma'am|madam|mister|mr|mrs|miss|professor|your (?:honou?r|majesty|highness)|guys|everyone|everybody|ladies|gentlemen|folks|viewers|subscribe|welcome (?:back )?to)\b/i;
// Said to a whole room: "you" is many people.
export const CROWD = /\b(?:ladies and gentlemen|(?:all|most|many|some|half) of you|my fellow \w+|graduates|you've made your (?:families|country)|your (?:families|communities))\b/i;
