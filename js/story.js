/* 학년 연결 지도(#/map)와 수학 이야기와 진로(#/story). 단원 화면에는 M.storyCard(단원 id)를 붙여 쓴다. */
(function () {
  const { h } = M;
  const JOB = 'https://www.career.go.kr/cloud/w/job/view?seq=';
  /* 단원 id: [이야기 제목, 이야기, [[출처, 주소]...], 커리어넷 번호, 직업, 하는 일과 수학, 생각할 질문] */
  const ST = {"g1u1":["체로 쳐서 남은 수","고대 그리스의 에라토스테네스는 소수를 하나씩 찾지 않고, 소수가 아닌 수를 지워 나가는 방법으로 이름을 남겼어요. 체로 모래를 거르듯 배수를 걸러 내면 소수만 남아요. 이 오래된 수들이 오늘날에는 비밀을 지켜요. RSA라는 암호는 아주 큰 두 소수를 곱하기는 쉽지만, 그 곱을 다시 두 소수로 나누기는 매우 어렵다는 점을 이용해요.",[["MacTutor 에라토스테네스","https://mathshistory.st-andrews.ac.uk/Biographies/Eratosthenes"],["Wolfram MathWorld RSA","https://mathworld.wolfram.com/RSAEncryption.html"]],435,"정보보호전문가","정보를 훔치거나 망가뜨리려는 공격을 막는 일을 해요. 정보를 암호로 바꾸는 원리를 이해할 때 소수와 소인수분해를 만나요.","15는 바로 소인수분해할 수 있는데, 221은 왜 더 오래 걸릴까요?"],
    "g1u2":["빨간 막대와 검은 막대","고대 중국의 수학책 『구장산술』에는 음수를 계산하는 규칙이 나와요. 이 책에 풀이를 단 유휘는 얻은 것과 잃은 것을 서로 다른 셈 막대로 나타낸다고 적었어요. 빨간 막대는 양수, 검은 막대는 음수였어요. 음수를 색으로 구별한 셈이에요. 눈에 보이지 않는 \"모자란 양\"도 이렇게 하면 손으로 옮기며 셀 수 있었어요.",[["어사이너스대 수업 자료(유휘의 주석)","https://digitalcommons.ursinus.edu/context/triumphs_linear/article/1001/viewcontent/F3_Solving_a_System_of_Linear_Equations_Using_Ancient_Chinese_Methods_12.11.2018.pdf"],["MacTutor 구장산술","https://mathshistory.st-andrews.ac.uk/HistTopics/Nine_chapters/"]],206,"회계사","회사가 쓴 장부와 재무제표가 바른지 살펴보고 보고서를 써요. 번 돈과 쓴 돈, 이익과 손실을 부호가 있는 수로 생각하면 흐름이 한눈에 들어와요.","이익이 −300만 원이라는 말은 무슨 뜻일까요?"],
    "g1u3":["모르는 수는 왜 x일까?","모르는 수를 알파벳 뒤쪽의 x, y, z로, 아는 수를 앞쪽의 a, b, c로 쓰는 습관은 프랑스의 데카르트가 1637년에 낸 『기하학』에서 비롯되었어요. 그런데 데카르트는 왜 그렇게 정했는지 설명을 남기지 않았어요. 인쇄소에 x 활자가 많아서였다는 이야기도 전해지지만 확인된 사실은 아니에요. 글자 하나를 정하자 긴 문장이 짧은 식이 되었어요.",[["MacTutor 변수 기호의 역사","https://mathshistory.st-andrews.ac.uk/Miller/mathsym/variables/"]],169,"영양사","먹는 사람에게 맞게 식단을 짜는 일을 해요. 밥 1인분의 열량이 a kcal라면 x인분은 ax kcal예요. 재료의 양이 바뀌어도 식에 수만 넣으면 다시 계산할 수 있어요.","우리 반 간식의 열량을 문자를 써서 나타낸다면 무엇을 문자로 놓을까요?"],
    "g1u4":["그림과 식을 이어 준 생각","점의 자리를 수로 나타내는 좌표에는 데카르트의 이름이 따라다녀요. 하지만 그의 책 『기하학』(1637년)에 지금과 똑같은 좌표평면이 나오지는 않아요. 데카르트가 쓴 기준선은 꼭 직각으로 만나지 않았어요. 뒤에 다듬어진 지금의 좌표평면 덕분에 그림을 식으로, 식을 그림으로 바꿀 수 있어요. 게임 화면 속 캐릭터의 자리도 두 수로 나타내요.",[["미국 국립학술원 출판부, 대수학의 역사","https://www.nationalacademies.org/read/11540/chapter/8"]],148,"항공교통관제사","비행기가 안전하게 뜨고 내리도록 순서와 길을 알려 줘요. 화면에서 비행기의 위치와 높이를 확인하고, 시간이 지나면 어디쯤 갈지 헤아려야 해요.","하늘의 비행기 자리를 정하려면 수가 몇 개 필요할까요?"],
    "g1u5":["눈금 없는 자와 컴퍼스","고대 그리스의 유클리드가 쓴 『원론』에서는 도형을 그릴 때 곧은 자와 컴퍼스만 써요. 자로 길이를 재거나 각도기로 각을 재는 일은 하지 않아요. 재는 값에는 조금씩 틀림이 섞이지만, 까닭을 따져 가며 그린 도형은 누가 그려도 정확하다고 말할 수 있기 때문이에요. 도구를 줄이자 \"왜 그런가\"를 설명하는 힘이 커졌어요.",[["유클리드 원론 (텍사스대 공개본)","https://farside.ph.utexas.edu/Books/Euclid/Elements.pdf"]],295,"패턴사","디자이너의 그림을 보고 옷의 본을 만들어요. 앞판과 뒤판의 이어지는 선은 길이가 맞아야 하고, 왼쪽과 오른쪽 조각은 서로 포개어지는 합동이어야 해요.","옷본의 왼쪽과 오른쪽 조각이 합동인지 재지 않고 확인하려면 어떻게 할까요?"],
    "g1u6":["부채꼴 하나로 잰 지구","에라토스테네스는 하짓날 정오에 이집트의 시에네에서는 해가 머리 위에 오지만, 알렉산드리아에서는 약 7.2° 기울어진다는 것을 이용했어요. 7.2°는 한 바퀴의 50분의 1이에요. 그래서 두 도시 사이의 거리를 50배 하면 지구 둘레가 된다고 생각했지요. 중심각과 호의 길이가 정비례한다는 사실만으로 지구를 잰 거예요.",[["브리태니커 에라토스테네스","https://www.britannica.com/biography/Eratosthenes"],["미국물리학회","https://www.aps.org/apsnews/2006/06/eratosthenes-measures-earth"]],155,"바닥재시공원","타일이나 카펫을 바닥과 벽에 붙이는 일을 해요. 도면을 보고 타일의 모양을 정하고, 수직과 수평을 재며, 모서리에 맞게 잘라요. 한 점에 모인 각의 합이 360°가 되어야 틈이 없어요.","정오각형 타일만으로는 왜 바닥을 빈틈없이 채울 수 없을까요?"],
    "g1u7":["무덤에 새긴 공과 원기둥","고대 그리스의 아르키메데스는 원기둥 안에 꼭 맞게 들어가는 공의 부피가 원기둥 부피의 3분의 2라는 것을 밝혔어요. 이 발견을 무척 아껴서 무덤에 공과 원기둥을 새겨 달라고 부탁했다고 해요. 먼 훗날 로마의 키케로는 가시덤불 속에서 공과 원기둥 모양이 있는 작은 기둥을 보고 그의 무덤을 찾았다고 글로 남겼어요.",[["MacTutor 아르키메데스","https://mathshistory.st-andrews.ac.uk/Biographies/Archimedes"],["키케로의 글 (뉴욕대)","https://math.nyu.edu/Archimedes/Tomb/Cicero.html"]],64,"도자기제조원","흙으로 그릇을 빚고 말린 뒤 가마에 구워요. 물레를 돌려 만든 그릇은 회전체예요. 그릇의 옆모습 선을 보면 완성된 모양과 담기는 양을 짐작할 수 있어요.","옆모습이 어떤 선이어야 돌렸을 때 원뿔 모양 그릇이 될까요?"],
    "g1u8":["생명을 구한 그림","영국의 간호사 플로렌스 나이팅게일은 크림 전쟁 뒤에 군인들이 숨진 까닭을 달마다 나누어 그림으로 그렸어요. 부채꼴 조각의 넓이가 사람 수를 나타내요. 그림을 보면 다쳐서 숨진 사람보다 병으로 숨진 사람이 훨씬 많았고, 위생이 좋아진 뒤 크게 줄었다는 것이 드러나요. 숫자로 가득한 표보다 그림 한 장이 더 잘 전해졌어요.",[["런던 과학박물관 학술지","https://journal.sciencemuseum.ac.uk/article/nightingale-and-martineau"],["요크대 통계사 자료","https://www.york.ac.uk/depts/maths/histstat/small.htm"]],230,"시장 및 여론조사전문가","사람들의 생각이나 좋아하는 물건을 조사하고, 결과를 분석해 보고서로 써요. 조사한 사람 수가 다른 두 모임을 견줄 때 상대도수가 꼭 필요해요.","100명 중 40명과 50명 중 25명, 어느 쪽이 더 인기 있다고 말할 수 있을까요?"],
    "g2u1":["장사와 측량을 바꾼 작은 책","1585년, 지금의 벨기에에서 태어난 시몬 스테빈은 소수로 계산하는 법을 알려 주는 얇은 책을 냈어요. 별을 보는 사람, 땅을 재는 사람, 상인을 위해서였지요. 소수를 처음 만든 사람은 아니에요. 중국과 아랍에서는 훨씬 전부터 썼어요. 하지만 이 책 덕분에 유럽에 널리 알려졌어요. 분수를 소수로 바꾸면 크기를 바로 견줄 수 있어요.",[["MacTutor 스테빈","https://mathshistory.st-andrews.ac.uk/Biographies/Stevin"]],234,"외환딜러","여러 나라 돈의 값을 살피며 사고팔아요. 환율은 소수로 나타내는데, 끝자리의 작은 차이도 큰돈을 다룰 때는 큰 차이가 돼요.","1÷3의 값을 0.33으로 쓰고 300만을 곱하면 원래 값과 얼마나 차이가 날까요?"],
    "g2u2":["아홉 살 조카가 지은 이름","1 뒤에 0이 100개 붙은 수를 구골이라고 해요. 미국의 수학자 캐스너가 아홉 살 조카에게 아주 큰 수의 이름을 지어 달라고 해서 나온 말이에요. 0을 모두 적으면 길지만 거듭제곱으로는 10의 100제곱, 짧게 끝나요. 검색 회사 구글(Google)의 이름도 이 말의 철자를 바꾼 것이에요. 지수는 큰 수를 작게 접어 주는 도구예요.",[["MacTutor 캐스너","https://mathshistory.st-andrews.ac.uk/Biographies/Kasner"],["Wolfram MathWorld 구골","https://mathworld.wolfram.com/Googol.html"]],431,"데이터베이스관리자","많은 자료를 정리해 저장하고 안전하게 지켜요. 컴퓨터의 저장 공간은 2의 거듭제곱과 가까워요. 자료가 몇 배로 늘어날 때 공간이 얼마나 필요할지 지수로 어림해요.","자료가 해마다 2배로 늘어난다면 10년 뒤에는 처음의 몇 배일까요?"],
    "g2u3":["두 기호의 첫 등장","크다와 작다를 나타내는 >와 <는 1631년에 나온 영국 수학자 토머스 해리엇의 책에 처음 인쇄되었어요. 해리엇이 세상을 떠난 뒤 다른 사람들이 원고를 모아 펴낸 책이라, 책에 찍힌 모양은 그가 직접 쓴 기호와 다르다고 해요. 두 줄을 더한 \"작거나 같다\" 기호는 그보다 약 100년 뒤인 1734년에 프랑스의 부게가 썼어요.",[["MacTutor 관계 기호의 역사","https://mathshistory.st-andrews.ac.uk/Miller/mathsym/relation/"]],215,"물류관리사","물건을 나르고 보관하는 방법을 계획해요. 트럭에 실을 수 있는 무게, 정해진 비용처럼 넘으면 안 되는 조건을 부등식으로 나타내면 가능한 계획만 고를 수 있어요.","트럭에 1000 kg까지 실을 수 있어요. 한 상자가 35 kg이면 몇 상자까지 실을 수 있을까요?"],
    "g2u4":["셈판 위의 연립방정식","고대 중국의 『구장산술』에는 \"방정\"이라는 장이 있어요. 문제가 18개 있고, 모르는 수가 여러 개인 문제를 셈판 위에 막대로 늘어놓아 풀었어요. 한 줄에 수를 곱한 뒤 다른 줄에서 빼면 모르는 수가 하나씩 사라져요. 우리가 배우는 두 식을 빼서 문자를 없애는 방법과 생각이 같아요. 방정식이라는 말에도 이 \"방정\"이 들어 있어요.",[["MacTutor 구장산술","https://mathshistory.st-andrews.ac.uk/HistTopics/Nine_chapters/"],["브리태니커 동아시아 수학","https://www.britannica.com/science/East-Asian-mathematics/The-great-early-period-1st-7th-centuries"]],162,"식품공학기술자","영양과 맛을 생각해 재료를 고르고 새 식품을 만들어요. 두 재료를 섞어 전체 무게와 영양소의 양을 모두 맞추려면 조건 두 개를 함께 만족하는 값을 찾아야 해요.","단백질과 무게, 두 조건을 모두 맞추려면 왜 재료가 두 가지 이상 필요할까요?"],
    "g2u5":["f(x)는 언제 태어났을까?","함수를 뜻하는 영어 function을 수학에서 처음 쓴 사람은 독일의 라이프니츠로 알려져 있어요. 1673년의 일이에요. 처음에는 곡선과 관련된 여러 길이를 가리키는 말이었어요. 그 뒤 뜻이 점점 다듬어졌고, 1734년에는 스위스 출신 오일러가 f(x)라는 기호를 썼어요. 괄호 안에 무엇을 넣는지 바로 보이는 편리한 기호예요.",[["MacTutor 함수 기호의 역사","https://mathshistory.st-andrews.ac.uk/Miller/mathsym/functions/"],["조지아대 수학교육 학술지","https://openjournals.libs.uga.edu/tme/article/download/1764/1672/2695"]],212,"도시 및 교통설계전문가","사람 수와 도로, 날씨 같은 자료를 살펴 도시와 길을 계획해요. 해마다 비슷하게 늘어나는 인구는 일차함수로 어림해서 앞으로 필요한 도로와 시설을 미리 헤아릴 수 있어요.","인구가 해마다 똑같은 수만큼 늘지 않는다면 일차함수로 예상한 값은 어떻게 될까요?"],
    "g2u6":["삼각형의 점들이 한 줄로","삼각형에는 \"가운데\"라고 부를 만한 점이 여러 개 있어요. 외심, 무게중심, 그리고 세 높이가 만나는 점도 있지요. 1765년 오일러는 이 세 점이 언제나 한 직선 위에 있다는 것을 밝혔어요. 정삼각형에서는 세 점이 하나로 겹쳐요. 따로 찾은 점들이 한 줄로 서는 이 직선을 오일러 직선이라고 불러요.",[["수학 백과사전 오일러 직선","https://encyclopediaofmath.org/wiki/Euler_straight_line"]],46,"건축공학기술자","건물의 뼈대를 설계하고 공사가 안전하게 되는지 살펴요. 막대 네 개로 만든 사각형 틀은 찌그러질 수 있지만, 대각선을 하나 더해 삼각형 두 개로 만들면 모양이 굳어져요.","세 변의 길이가 정해지면 삼각형의 모양이 하나뿐인 까닭은 무엇일까요?"],
    "g2u7":["그림자로 잰 피라미드","전해지는 이야기에 따르면, 고대 그리스의 탈레스는 자기 그림자의 길이가 키와 같아지는 때를 골라 피라미드의 그림자를 재고 높이를 알아냈다고 해요. 탈레스가 살던 때보다 수백 년 뒤에 적힌 글이라 정말인지는 알 수 없어요. 그래도 방법은 옳아요. 같은 때 햇빛이 만드는 직각삼각형들은 서로 닮은 도형이에요.",[["MacTutor 탈레스","https://mathshistory.st-andrews.ac.uk/Biographies/Thales"]],125,"캐드원","컴퓨터로 건물이나 기계의 도면을 그려요. 큰 건물을 줄여 그린 도면은 실제와 닮은 도형이에요. 비스듬한 부재의 길이는 피타고라스 정리로 확인할 수 있어요.","도면의 길이를 100분의 1로 줄이면 넓이는 몇 분의 1이 될까요?"],
    "g2u8":["편지로 시작된 확률","1654년, 프랑스의 파스칼과 페르마는 편지로 한 문제를 풀었어요. 내기를 도중에 멈추면 걸린 돈을 어떻게 나누어야 공평할까 하는 문제였어요. 두 사람은 지난 점수만 보지 않고 앞으로 일어날 수 있는 경우를 모두 따졌어요. 이 편지가 확률 이론의 바탕이 되었다고 해요. 아직 일어나지 않은 일도 차근차근 셀 수 있게 된 거예요.",[["미국물리학회","https://www.aps.org/apsnews/2009/07/pascal-letters-fermat-points"]],217,"보험계리인","사고나 질병이 일어날 가능성을 통계로 계산해 보험료를 정해요. 한 사람의 앞날은 알 수 없어도, 많은 사람의 자료를 모으면 비율을 어림할 수 있어요.","한 번 던진 주사위의 결과는 모르는데, 6000번 던진 결과는 왜 어림할 수 있을까요?"],
    "u1":["점토판에 남은 √2","약 3600년에서 3900년 전, 고대 바빌로니아에서 누군가 점토판에 정사각형과 대각선을 그렸어요. 정사각형 옆에는 한 변의 길이 30도 적혀 있어요. 대각선 근처에는 한 변에 곱하면 대각선의 길이가 되는 수가 적혀 있는데, √2의 값과 소수점 아래 다섯째 자리까지 같아요. 계산기가 없던 때에도 끝없이 이어지는 수에 이렇게 가까이 다가갔어요.",[["MacTutor 바빌로니아와 피타고라스 정리","https://mathshistory.st-andrews.ac.uk/HistTopics/Babylonian_Pythagoras/"]],108,"인쇄기조작원","종이의 종류와 크기를 정하고 책이나 신문을 인쇄해요. A4 같은 종이는 가로와 세로의 비가 약 1 : √2예요. 그래서 반으로 접거나 두 배로 키워도 그림이 잘리지 않아요.","A4를 A3로 넓이 2배가 되게 키울 때, 복사기에는 왜 약 141%라고 나올까요?"],
    "u2":["제곱표로 하는 곱셈","고대 바빌로니아 사람들은 제곱한 수를 모은 표를 가지고 있었어요. 두 수의 합의 제곱에서 차의 제곱을 빼고 4로 나누면 두 수의 곱이 나와요. 그래서 큰 구구단표가 없어도 제곱표만 있으면 곱셈을 할 수 있었어요. 곱셈 공식을 펼쳐 보면 왜 그런지 바로 알 수 있어요. 오래된 계산 비법이 바로 식의 모양 바꾸기였던 거예요.",[["MacTutor 바빌로니아 수학","https://mathshistory.st-andrews.ac.uk/HistTopics/Babylonian_mathematics"]],17,"수학연구원","새로운 이론을 연구하고, 만든 수학 모형을 암호나 컴퓨터, 금융 같은 분야에 적용해요. 복잡한 식을 인수의 곱으로 바꾸면 숨은 구조가 보이고 계산도 줄어들어요.","제곱표만 써서 23×17을 구해 볼까요? 합은 40, 차는 6이에요."],
    "u3":["정사각형으로 푼 방정식","대수학을 뜻하는 영어 algebra는 9세기 바그다드의 알콰리즈미가 쓴 책 제목 속 \"알자브르\"에서 나왔어요. 이 책은 이차방정식을 여러 종류로 나누고 푸는 법을 알려 줘요. 그의 이름은 알고리즘이라는 말도 남겼어요. 그는 식의 뜻을 도형으로도 설명했어요. 모자란 귀퉁이를 채워 정사각형을 만드는 생각은 완전제곱식을 이용한 풀이와 같아요.",[["MacTutor 알콰리즈미","https://mathshistory.st-andrews.ac.uk/Biographies/Al-Khwarizmi"]],151,"항공우주공학기술자","비행기와 로켓, 인공위성을 설계하고 시험해요. 위로 쏘아 올린 물체가 어떤 높이를 지나는 때를 구하는 계산에서 이차방정식을 만나요. 해가 두 개면 올라갈 때와 내려올 때예요.","시간을 구했는데 해 하나가 음수라면 어떻게 해야 할까요?"],
    "u4":["공이 그리는 길","옆으로 던진 물체는 어떤 길을 그릴까요? 이탈리아의 갈릴레이는 빗면에서 공을 굴리는 실험을 하며 떨어지는 운동을 연구했고, 던진 물체가 포물선을 그린다는 것을 알아냈어요. 이 결과는 1638년에 책으로 나왔어요. 옆으로는 일정하게 가고 아래로는 시간의 제곱에 비례해 떨어지기 때문이에요. 공기의 영향이 크면 길이 조금 달라져요.",[["MacTutor 갈릴레이","https://mathshistory.st-andrews.ac.uk/Biographies/Galileo"],["갈릴레이 『새로운 두 과학』 번역","https://www.spirasolaris.ca/sbb6Fourth_Day.pdf"]],441,"애니메이터","그림 속 캐릭터와 물건이 살아 움직이도록 만들어요. 튀어 오르는 공을 자연스럽게 그리려면 포물선을 따라 위에서는 천천히, 아래에서는 빠르게 움직이게 해야 해요.","공이 꼭대기 근처에 있는 장면은 왜 더 촘촘하게 그려야 자연스러울까요?"],
    "u5":["잘못 옮긴 말 사인","사인(sine)이라는 말은 옮겨 적다가 생긴 이름이에요. 인도에서 쓰던 \"지야\"라는 말을 아랍 사람들이 소리대로 \"지바\"라고 적었어요. 나중에 이 말이 주름이라는 뜻의 \"자이브\"로 바뀌었고, 유럽 사람들은 그 뜻을 라틴어 \"시누스\"로 옮겼어요. 그래서 직각삼각형과 아무 관계없는 주름이라는 말이 sin의 뿌리가 되었어요.",[["MacTutor 삼각함수의 역사","https://mathshistory.st-andrews.ac.uk/HistTopics/Trigonometric_functions"]],32,"측량사","땅의 모양과 위치, 높이, 넓이를 재어 도면을 만들어요. 직접 올라가기 어려운 곳의 높이는 거리와 올려다본 각을 재고 삼각비로 계산해요.","나무까지 20 m 떨어진 곳에서 올려다본 각이 45°라면, 눈높이에서 나무 꼭대기까지는 몇 m일까요?"],
    "u6":["황소를 바쳤다는 정리","반원 위의 한 점과 지름의 양 끝을 이으면 언제나 직각이 돼요. 이 사실은 탈레스의 정리라고도 불러요. 탈레스가 원 안에 직각삼각형을 처음 그리고 황소를 바쳤다는 이야기가 전해져요. 다만 직접 남긴 글은 없고 훨씬 뒤의 책에 나오는 이야기예요. 유클리드의 『원론』 3권에는 이 성질의 증명이 실려 있어요.",[["인터넷 철학 백과사전","https://iep.utm.edu/thales"]],299,"문화재보존원","깨지거나 상한 문화재를 원래 모습에 가깝게 되살려요. 둥근 접시 조각이 하나만 남아 있어도 현 두 개의 수직이등분선을 그으면 원의 중심과 처음 크기를 알 수 있어요.","접시 조각에서 현을 하나만 그으면 왜 중심을 정할 수 없을까요?"],
    "u7":["상자그림을 만든 사람","상자그림은 생각보다 젊은 그림이에요. 미국의 통계학자 존 튜키가 1970년 무렵 소개했고, 1977년에 낸 책으로 널리 알려졌어요. 자료를 다섯 개의 수로 줄여 상자와 선으로 그리면 여러 모임의 흩어진 정도를 한 번에 견줄 수 있어요. 계산을 시작하기 전에 자료를 먼저 눈으로 살펴보자는 것이 튜키의 생각이었어요.",[["상자그림 40년 (H. Wickham)","https://vita.had.co.nz/papers/boxplots.pdf"]],36,"통계학연구원","자연과 사회에서 얻은 자료를 분석해 더 좋은 결정을 돕는 일을 해요. 평균이 같은 두 자료도 표준편차가 다르면 전혀 다른 이야기가 돼요.","평균 점수가 같은 두 선수 중 한 명을 뽑는다면 무엇을 더 살펴볼까요?"]};
  /* 먼저 배울 [단원, 소단원] → 이어지는 [단원, 소단원], 까닭 (교과서의 준비 학습과 본문으로 확인) */
  const LINKS = [
    ["g1u1",1,"g2u2",0,"같은 수를 거듭 곱하는 거듭제곱을 알아야 지수끼리 더하고 빼는 지수법칙이 보여요."],
    ["g1u1",1,"g2u1",1,"분모를 소인수분해해서 2와 5만 있는지 보면 유한소수인지 알 수 있어요."],
    ["g1u1",1,"u2",2,"수를 소수의 곱으로 나타내듯이, 다항식을 인수의 곱으로 나타내요."],
    ["g1u2",0,"g1u4",0,"수직선 두 개를 직각으로 만나게 하면 좌표평면이 돼요."],
    ["g1u2",4,"g1u3",1,"유리수의 곱셈과 분배법칙으로 일차식을 계산해요."],
    ["g1u2",0,"g2u1",0,"유리수의 뜻을 알아야 분수를 소수로 바꾸어 유한소수와 무한소수로 나눌 수 있어요."],
    ["g1u2",1,"g2u3",0,"부등호로 수의 크기를 나타내던 것을 문자가 있는 식으로 넓혀요."],
    ["g1u2",0,"u1",2,"유리수를 알아야 유리수가 아닌 수, 무리수를 구별할 수 있어요."],
    ["g1u3",0,"g1u4",2,"문자에 수를 넣어 식의 값을 구할 줄 알면 정비례 관계의 표와 그래프를 만들 수 있어요."],
    ["g1u3",2,"g2u2",3,"일차식의 동류항끼리 모으던 방법이 다항식의 덧셈과 뺄셈으로 이어져요."],
    ["g1u3",4,"g2u3",2,"이항하고 정리하는 방법은 같아요. 음수로 나눌 때 부등호의 방향만 조심해요."],
    ["g1u3",4,"g2u4",1,"문자 하나를 없애면 이미 풀 줄 아는 일차방정식이 돼요."],
    ["g1u3",4,"u3",1,"이차방정식을 인수분해하면 일차방정식 두 개로 나뉘어요."],
    ["g1u4",2,"g2u5",1,"정비례의 그래프를 위아래로 평행이동하면 일차함수의 그래프가 돼요."],
    ["g1u4",0,"u7",2,"순서쌍을 점으로 찍던 방법으로 두 변량의 산점도를 그려요."],
    ["g1u5",3,"g1u6",1,"평행선의 엇각과 동위각으로 삼각형 세 각의 합이 180°인 까닭을 설명해요."],
    ["g1u5",6,"g2u6",0,"삼각형의 합동 조건이 이등변삼각형의 성질을 설명하는 도구가 돼요."],
    ["g1u5",3,"g2u6",4,"평행선의 성질과 합동을 함께 써서 평행사변형의 성질을 밝혀요."],
    ["g1u5",6,"g2u7",1,"모양과 크기가 같은 합동에서, 모양만 같은 닮음으로 넓혀요."],
    ["g1u5",3,"g2u7",2,"평행선이 만드는 같은 각을 찾으면 닮은 삼각형이 보여요."],
    ["g1u6",1,"g2u6",0,"삼각형의 내각과 외각의 관계로 도형의 각을 구해요."],
    ["g1u6",4,"g1u7",3,"원뿔의 옆면을 펼치면 부채꼴이에요. 부채꼴의 넓이로 겉넓이를 구해요."],
    ["g1u6",3,"u6",2,"중심각과 호의 관계를 바탕으로 원주각의 성질을 알아봐요."],
    ["g1u7",2,"g2u7",0,"닮은 입체도형은 길이가 2배일 때 부피가 8배가 돼요."],
    ["g1u8",3,"g2u8",1,"여러 번 해 볼 때 상대도수가 가까워지는 값으로 확률의 뜻을 알아봐요."],
    ["g1u8",0,"u7",0,"대푯값인 평균을 정한 뒤, 자료가 평균에서 흩어진 정도를 재요."],
    ["g2u2",4,"u2",0,"단항식과 다항식의 곱셈을 넓혀 다항식끼리 곱해요."],
    ["g2u2",3,"u1",5,"동류항끼리 모으듯이, 근호 안의 수가 같은 것끼리 더하고 빼요."],
    ["g2u4",1,"g2u5",6,"연립방정식의 해는 두 직선이 만나는 점의 좌표예요."],
    ["g2u5",1,"u4",2,"일차함수의 그래프를 옮기던 평행이동을 포물선에도 써요."],
    ["g2u6",4,"g2u7",2,"평행사변형의 마주 보는 변이 같다는 성질로 선분의 길이의 비를 밝혀요."],
    ["g2u6",3,"u6",1,"내심을 배울 때 만난 원의 접선을 원 밖의 한 점에서 그어 봐요."],
    ["g2u6",0,"u6",2,"반지름이 만드는 이등변삼각형으로 원주각이 중심각의 반인 까닭을 설명해요."],
    ["g2u6",1,"u6",0,"직각삼각형의 합동으로 원의 중심과 현의 관계를 밝혀요."],
    ["g2u7",4,"u1",0,"피타고라스 정리로 대각선의 길이를 구하다 보면 제곱근이 필요해져요."],
    ["g2u7",0,"u5",0,"한 예각이 같은 직각삼각형은 모두 닮음이라 변의 비가 정해져요. 그 비가 삼각비예요."],
    ["g2u7",4,"u5",1,"피타고라스 정리로 남은 변의 길이를 구해 30°, 45°, 60°의 삼각비를 알아내요."],
    ["u1",0,"u3",2,"제곱해서 어떤 수가 되는 값을 찾는 것이 바로 제곱근을 이용한 풀이예요."],
    ["u1",4,"u5",1,"30°, 45°, 60°의 삼각비에는 √2와 √3이 나와서 분모의 유리화를 써요."],
    ["u1",0,"u7",0,"분산의 음이 아닌 제곱근이 표준편차예요."],
    ["u2",3,"u3",1,"이차식을 두 일차식의 곱으로 바꾸면 방정식의 해가 보여요."],
    ["u2",3,"u4",3,"완전제곱식으로 모양을 바꾸면 포물선의 꼭짓점을 바로 읽을 수 있어요."],
  ];
  const plain = (t) => String(t).replace(/<[^>]+>/g, '');
  const col = (u) => (M.areas.find((a) => a.key === u.area) || {}).color || '#0b74d1';
  const nameOf = (u) => u.no + '. ' + u.title;
  const gName = (u) => M.gradeInfo(u.grade).short;
  const sorted = () => M.grades.flatMap((g) => M.gradeUnits(g.g));
  const css = () => M.addCss('story', CSS);

  /* ================= 이야기 ================= */
  M.storyOf = (id) => { const s = ST[id]; return s ? { unit: id, title: s[0], text: s[1], src: s[2].map(([name, url]) => ({ name, url })), job: { name: s[4], text: s[5], ask: s[6], src: { name: '커리어넷 직업백과', url: JOB + s[3] } } } : null; };
  const link = (o) => h('a', { href: o.url, target: '_blank', rel: 'noopener noreferrer' }, o.name);
  /* 삽화: assets/story/<단원>.webp (600×420). 아직 없거나 불러오지 못하면 자리를 없앤다 */
  const pic = (id) => { const f = h('div', { class: 'st2-pic' }), i = h('img', { alt: '', width: 600, height: 420, loading: 'lazy', decoding: 'async', onerror: () => f.remove() }); i.setAttribute('src', 'assets/story/' + id + '.webp?v=1'); f.append(i); return f; };
  /* 단원 화면에서 넘어왔으면 그 단원 id를 한 번만 꺼내 쓴다 */
  const from = (k) => { let v = null; try { v = sessionStorage.getItem(k); sessionStorage.removeItem(k); } catch (e) {} return v && M.unitOf(v) ? v : null; };
  M.storyCard = (id, o = {}) => {
    css(); const s = M.storyOf(id), u = M.unitOf(id); if (!s || !u) return null;
    return h('article', { class: 'st2-card', style: { '--ac': col(u) }, 'aria-label': gName(u) + ' ' + nameOf(u) + ' 이야기' },
      o.head === false ? null : h('a', { class: 'st2-un', href: '#/' + id }, gName(u) + ' ' + nameOf(u)),
      h('div', { class: 'st2-top' },
        h('div', { class: 'st2-say' }, h('h3', null, s.title), h('p', { class: 'st2-tx' }, s.text), h('p', { class: 'st2-src' }, '참고: ', s.src.map((x, i) => [i ? ', ' : null, link(x)]))),
        pic(id)),
      h('div', { class: 'st2-job' }, h('h4', null, h('span', null, '진로'), s.job.name), h('p', null, s.job.text), h('p', { class: 'st2-ask' }, h('b', null, 'Q. '), s.job.ask), h('p', { class: 'st2-src' }, '하는 일 참고: ', link(s.job.src))));
  };
  const seg = (list, val, set, label) => { const el = h('div', { class: 'st2-seg', role: 'group', 'aria-label': label }); const bs = list.map(([v, t]) => h('button', { type: 'button', class: v === val ? 'on' : '', 'aria-pressed': v === val ? 'true' : 'false', onclick: () => { bs.forEach((b, i) => { const on = list[i][0] === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); set(v); } }, t)); el.append(...bs); return el; };
  M.pages = M.pages || {};
  M.pages.story = { title: '수학 이야기와 진로', desc: '단원마다 1분 이야기 하나와 그 수학을 쓰는 직업 하나를 모았어요.', mount(stage) {
    css(); const box = h('div', { class: 'st2-grid' });
    const draw = (g) => { M.clear(box).append(...M.gradeUnits(g).map((u) => M.storyCard(u.id))); };
    const want = from('jm-story-unit'), g0 = want ? M.unitOf(want).grade : M.grade;
    stage.append(seg(M.grades.map((g) => [g.g, g.short]), g0, draw, '학년 고르기'), box); draw(g0);
    if (want) setTimeout(() => { const c = box.children[M.gradeUnits(g0).findIndex((u) => u.id === want)]; if (c && c.isConnected) c.scrollIntoView({ block: 'center' }); }, 80);
  } };

  /* ================= 학년 연결 지도 ================= */
  const reach = (id, from, to) => { const s = new Set(), q = [id]; while (q.length) { const x = q.pop(); LINKS.forEach((l) => { if (l[from] === x && !s.has(l[to])) { s.add(l[to]); q.push(l[to]); } }); } return s; };
  M.mapLinks = LINKS;
  /* 섬 자리(가로 960, 세로 790). 다리가 서로 덜 엇갈리게 계산해서 정했다. 1학년은 왼쪽, 3학년은 오른쪽 */
  const W0 = 960, H0 = 790, POS = {
    g1u8: [84, 140], g1u1: [240, 184], g1u2: [84, 308], g1u3: [240, 352], g1u5: [84, 476], g1u4: [240, 520], g1u6: [84, 644], g1u7: [240, 688],
    g2u8: [402, 140], g2u1: [558, 184], g2u3: [402, 308], g2u2: [558, 352], g2u4: [402, 476], g2u5: [558, 520], g2u6: [402, 644], g2u7: [558, 688],
    u7: [720, 140], u1: [720, 308], u3: [876, 352], u2: [720, 476], u4: [876, 520], u6: [720, 644], u5: [876, 688] };
  const areaOf = (id) => M.unitOf(id).area;
  /* 단원끼리의 다리(소단원이 달라도 단원이 같으면 하나). big: 같은 영역에서 바로 이어지는 큰 줄기(돌아가는 길이 있으면 뺀다) */
  const bridges = () => {
    const E = []; LINKS.forEach((l) => { if (!E.some((e) => e.a === l[0] && e.b === l[2])) E.push({ a: l[0], b: l[2], in: areaOf(l[0]) === areaOf(l[2]) }); });
    const far = (e) => { const seen = new Set(), q = E.filter((x) => x.in && x.a === e.a && x !== e).map((x) => x.b); while (q.length) { const v = q.pop(); if (v === e.b) return true; if (!seen.has(v)) { seen.add(v); E.forEach((x) => x.in && x.a === v && q.push(x.b)); } } return false; };
    E.forEach((e) => { e.big = e.in && !far(e); e.pts = curve(e.a, e.b); }); return E;
  };
  /* 다른 섬을 비켜 가는 가장 덜 굽은 길 */
  const inBox = (p, c) => Math.abs(p[0] - c[0]) < 60 && p[1] > c[1] - 46 && p[1] < c[1] + 74;
  const onIsle = (p, c, m) => Math.hypot((p[0] - c[0]) / (50 + m), (p[1] - c[1]) / (32 + m)) < 1 || (Math.abs(p[0] - c[0]) < 54 + m && p[1] > c[1] + 20 && p[1] < c[1] + 62 + m);
  const curve = (a, b) => {
    const p = POS[a], q = POS[b], L = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L; let best = null, bc = 1e9;
    [0, 24, -24, 48, -48, 76, -76, 110, -110, 150, -150].forEach((k) => {
      const cx = (p[0] + q[0]) / 2 + nx * k * 2, cy = (p[1] + q[1]) / 2 + ny * k * 2, r = []; let c = Math.abs(k) * .06;
      for (let i = 0; i <= 60; i++) { const t = i / 60, u = 1 - t, z = [u * u * p[0] + 2 * u * t * cx + t * t * q[0], u * u * p[1] + 2 * u * t * cy + t * t * q[1]]; if (z[1] < 62 || z[1] > H0 - 8 || z[0] < 8 || z[0] > W0 - 8) c += 4; for (const o in POS) if (o !== a && o !== b && inBox(z, POS[o])) c += 2; r.push(z); }
      if (c < bc) { bc = c; best = r; }
    });
    const cut = best.filter((z) => !onIsle(z, p, 2) && !onIsle(z, q, 17)); return cut.length > 5 ? cut : best.slice(24, 37);
  };
  const dOf = (pts) => 'M' + pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L');
  const isle = (n) => { /* 섬 하나: 얕은 물, 모래, 풀, 나무 */
    const k = n % 3, sand = ['M14 50C10 32 34 19 66 18C102 16 128 28 129 47C130 66 104 77 70 77C38 78 17 68 14 50Z', 'M11 47C13 29 42 20 74 19C106 18 131 33 128 51C125 69 96 78 64 76C32 75 9 65 11 47Z', 'M15 44C20 26 50 17 80 20C112 23 132 36 127 54C122 71 90 79 58 76C28 73 11 60 15 44Z'][k];
    const grass = ['M27 45C26 32 46 24 69 24C95 23 115 32 115 44C115 57 95 63 70 63C46 64 28 58 27 45Z', 'M24 43C27 31 49 25 74 25C98 25 117 35 114 47C111 59 90 64 65 62C41 61 22 55 24 43Z', 'M28 41C33 29 55 23 80 26C103 28 118 38 113 49C108 60 84 65 60 62C38 59 24 52 28 41Z'][k];
    return '<svg class="st2-isle" viewBox="0 0 142 92" aria-hidden="true" focusable="false"><ellipse cx="74" cy="56" rx="68" ry="33" fill="#3f9d97" opacity=".22"/><path d="' + sand + '" fill="none" stroke="#f3fffc" stroke-width="9" opacity=".75"/><path d="' + sand + '" fill="#c99a5b" transform="translate(1.5 5)"/><path d="' + sand + '" fill="url(#st2-sand)"/><path d="' + grass + '" fill="#5d8f3c" transform="translate(1 3)"/><path d="' + grass + '" fill="url(#st2-grass)"/>' +
      (k === 1 ? '<path d="M22 44C24 36 24 31 21 25" fill="none" stroke="#8a5b2e" stroke-width="3.6" stroke-linecap="round"/><path d="M21 26C13 19 7 21 3 27C10 25 15 26 21 26C16 15 21 10 28 9C24 14 23 20 21 26C27 18 34 19 38 25C32 23 27 24 21 26Z" fill="#4f8a35"/>' : '<circle cx="20" cy="41" r="7.5" fill="#4f8a35"/><circle cx="28" cy="37" r="8.5" fill="#6aa744"/><circle cx="25" cy="34" r="3.4" fill="#93c866"/>') +
      '<circle cx="' + (112 - k * 3) + '" cy="62" r="3.4" fill="#d8c3a0"/><circle cx="' + (106 - k * 3) + '" cy="66" r="2.4" fill="#b99b72"/></svg>';
  };
  const sea = () => { /* 한 번만 그리는 바다 */
    let w = ''; for (let i = 0; i < 46; i++) { const x = (i * 211) % 930 + 8, y = (i * 137) % 750 + 22; w += '<path d="M' + x + ' ' + y + 'q7 -6 14 0t14 0" />'; }
    return '<defs><linearGradient id="st2-sand" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2cf"/><stop offset=".6" stop-color="#f3d9a2"/><stop offset="1" stop-color="#e2bd7c"/></linearGradient><linearGradient id="st2-grass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c2e08b"/><stop offset=".6" stop-color="#94c45f"/><stop offset="1" stop-color="#74a94a"/></linearGradient></defs>' +
      [162, 480, 798].map((x) => '<rect x="' + (x - 152) + '" y="26" width="304" height="756" rx="120" fill="#e9fbf4" opacity=".42"/><rect x="' + (x - 136) + '" y="44" width="272" height="722" rx="104" fill="#f7fff6" opacity=".34"/>').join('') +
      '<g fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".62">' + w + '</g>';
  };
  const boat = '<svg class="st2-boat" viewBox="0 0 64 56" aria-hidden="true" focusable="false"><ellipse cx="33" cy="50" rx="27" ry="5" fill="#3f9d97" opacity=".3"/><path d="M31 6V38" stroke="#7a4f2a" stroke-width="2.6" stroke-linecap="round"/><path d="M29 8L10 35H29Z" fill="#fffaf0"/><path d="M34 12L52 35H34Z" fill="#ffd27a"/><path d="M7 38H57L49 49H15Z" fill="#c4793a"/><path d="M7 38H57L55.500 40.500H9Z" fill="#e9a665"/></svg>';
  /* 다리 모양: pre 나무다리(먼저 배울 것), nxt 징검다리(이어지는 것) */
  const span = (g, pts, k) => {
    const d = dOf(pts), P = (c) => M.s('path', { d, class: c });
    if (k !== 'pre' && k !== 'nxt') { g.append(P('st2-b0 ' + k), P('st2-b1 ' + k)); return; }
    const n = pts.length - 1, e = pts[n], s = pts[Math.max(0, n - 5)], an = Math.atan2(e[1] - s[1], e[0] - s[0]) * 180 / Math.PI;
    g.append(P('st2-bs'), P('st2-ba ' + k), P('st2-bb ' + k), M.s('path', { d: 'M9 0L-9 -11L-5 0L-9 11Z', class: 'st2-bh ' + k, transform: 'translate(' + e[0].toFixed(1) + ' ' + e[1].toFixed(1) + ') rotate(' + an.toFixed(1) + ')' }));
  };
  const keyPic = (k) => { const v = M.s('svg', { viewBox: '0 0 84 26', width: 84, height: 26, 'aria-hidden': 'true' }), p = []; for (let i = 0; i <= 12; i++) p.push([8 + i * 5.4, 13]); span(v, p, k); return v; };
  M.pages.map = { title: '학년 연결 지도', desc: '섬을 누르면 먼저 알아야 할 것과 다음에 이어지는 것이 다리로 보여요.', mount(stage) {
    css(); let sel = null, area = '';
    const units = sorted(), node = {}, B = bridges();
    const back = M.s('svg', { class: 'st2-lines', viewBox: '0 0 ' + W0 + ' ' + H0, 'aria-hidden': 'true' }), road = M.s('g'); back.innerHTML = sea(); back.append(road);
    const mk = (u, i) => (node[u.id] = h('button', { type: 'button', class: 'st2-node', style: { '--ac': col(u), left: POS[u.id][0] / W0 * 100 + '%', top: POS[u.id][1] / H0 * 100 + '%' }, 'aria-pressed': 'false', onclick: () => pick(sel === u.id ? null : u.id) },
      h('span', { class: 'st2-land', 'aria-hidden': 'true', html: isle(i) + '<img alt="" width="600" height="420" loading="lazy" decoding="async">' }), h('b', { class: 'st2-flag' }, u.no), h('span', { class: 'st2-name' }, u.title)));
    const cols = M.grades.map((g, k) => h('section', { class: 'st2-col', 'aria-label': g.name }, h('h3', { style: { left: (162 + 318 * k) / W0 * 100 + '%' } }, g.name), M.gradeUnits(g.g).map((u, i) => mk(u, i + k))));
    units.forEach((u) => { const im = node[u.id].querySelector('img'); im.onerror = () => im.remove(); im.setAttribute('src', 'assets/unit/' + u.id + '.webp'); });
    const map = h('div', { class: 'st2-map' + (M.art && M.art.quiet() ? ' still' : '') }, back, h('span', { 'aria-hidden': 'true', html: boat }), cols), view = h('div', { class: 'st2-sea' }, map), info = h('section', { class: 'st2-info', 'aria-live': 'polite' });
    stage.append(seg([['', '모두']].concat(M.areas.map((a) => [a.key, a.name])), '', (v) => { area = v; pick(null); }, '영역 고르기'), h('p', { class: 'st2-swipe' }, '지도를 옆으로 밀면 다른 학년의 섬이 보여요.'), h('div', { class: 'st2-wrap' }, view, info));
    const item = (l, dir) => {
      const o = dir === 'pre' ? [l[0], l[1]] : [l[2], l[3]], me = dir === 'pre' ? l[3] : l[1], u = M.unitOf(o[0]), cur = M.unitOf(sel);
      const act = Object.values(M.acts).filter((a) => a.unit === o[0] && a.sec === o[1] && a.kind !== 'live' && a.kind !== 'team').sort((a, b) => (a.order || 0) - (b.order || 0))[0];
      return h('li', { style: { '--ac': col(u) } }, h('a', { class: 'st2-to', href: '#/' + o[0] }, gName(u) + ' ' + nameOf(u)), h('span', { class: 'st2-sec' }, u.secs[o[1]]), h('p', null, l[4]), h('small', null, '이 단원에서는: ' + cur.secs[me]), act ? h('a', { class: 'st2-act', href: '#/' + o[0] + '/' + act.id }, '해 보기: ' + plain(act.title)) : null);
    };
    function pick(id) {
      sel = id; const pre = id ? reach(id, 2, 0) : new Set(), nxt = id ? reach(id, 0, 2) : new Set();
      units.forEach((u) => { const b = node[u.id], rel = id === u.id ? 'me' : pre.has(u.id) ? 'pre' : nxt.has(u.id) ? 'nxt' : '', near = rel && rel !== 'me' && B.some((e) => (e.a === id && e.b === u.id) || (e.b === id && e.a === u.id)); b.className = 'st2-node' + (rel ? ' ' + rel + (near ? ' near' : '') : id || (area && u.area !== area) ? ' dim' : ''); b.setAttribute('aria-pressed', id === u.id ? 'true' : 'false'); b.setAttribute('aria-label', gName(u) + ' ' + nameOf(u) + (rel === 'pre' ? ', 먼저 배우는 단원' : rel === 'nxt' ? ', 이어지는 단원' : '')); });
      M.clear(info); info.className = 'st2-info' + (id ? ' on' : '');
      if (id) {
        const u = M.unitOf(id), a = LINKS.filter((l) => l[2] === id), b = LINKS.filter((l) => l[0] === id);
        info.append(h('div', { class: 'st2-ih' }, h('h3', null, h('a', { href: '#/' + id }, gName(u) + ' ' + nameOf(u))), h('button', { type: 'button', class: 'st2-x', 'aria-label': '설명 닫기', onclick: () => { pick(null); node[id].focus({ preventScroll: true }); } }, '✕')),
          h('a', { class: 'btn primary st2-go', href: '#/' + id }, '이 단원으로 가기'),
          h('h4', { class: 'pre' }, keyPic('pre'), '먼저 알아야 할 것'), a.length ? h('ul', null, a.map((l) => item(l, 'pre'))) : h('p', { class: 'st2-none' }, '초등학교에서 배운 내용으로 시작할 수 있어요.'),
          h('h4', { class: 'nxt' }, keyPic('nxt'), '다음에 이어지는 것'), b.length ? h('ul', null, b.map((l) => item(l, 'nxt'))) : h('p', { class: 'st2-none' }, '고등학교 수학으로 이어져요.'));
        info.scrollTop = 0;
      } else info.append(h('p', { class: 'st2-none' }, '섬 하나가 단원 하나예요. 섬을 눌러 보세요. 이어진 단원으로 다리가 놓여요.'), h('ul', { class: 'st2-key' }, h('li', { class: 'pre' }, keyPic('pre'), '먼저 배우는 단원'), h('li', { class: 'nxt' }, keyPic('nxt'), '이어지는 단원')), h('ul', { class: 'st2-ar' }, M.areas.map((a) => h('li', { style: { '--ac': a.color } }, a.name))));
      lines(pre, nxt); if (id) look(id);
    }
    /* 좁은 화면에서는 설명이 아래에 떠 있으므로, 고른 섬이 그 위에 보이게 살짝 옮긴다 */
    function look(id) {
      if (!map.isConnected || getComputedStyle(info).position !== 'fixed') return;
      const how = M.art && M.art.quiet() ? 'auto' : 'smooth', r = node[id].getBoundingClientRect(), low = info.getBoundingClientRect().top - 12;
      view.scrollTo({ left: POS[id][0] / W0 * map.clientWidth - view.clientWidth / 2, behavior: how });
      if (r.bottom > low || r.top < 90) scrollBy({ top: r.top + r.height / 2 - (90 + low) / 2, behavior: how });
    }
    function lines(pre, nxt) {
      M.clear(road); const top = [];
      B.forEach((e) => {
        if (!sel) { if (area ? areaOf(e.a) === area || areaOf(e.b) === area : e.big) span(road, e.pts, area && !e.in ? 'thin' : 'base'); return; }
        if (e.b === sel) top.push([e, 'pre']); else if (e.a === sel) top.push([e, 'nxt']);
        else if (pre.has(e.a) && pre.has(e.b)) span(road, e.pts, 'fpre'); else if (nxt.has(e.a) && nxt.has(e.b)) span(road, e.pts, 'fnxt');
      });
      if (top.length) { const g = M.s('g', { class: 'st2-new' }); top.forEach(([e, k]) => span(g, e.pts, k)); road.append(g); }
    }
    const fit = () => map.style.setProperty('--k', (map.clientWidth / W0).toFixed(3)), ro = new ResizeObserver(fit); ro.observe(map); fit();
    const want = from('jm-map-unit'); pick(want);
    const x0 = (want ? POS[want][0] : 162 + 318 * Math.max(0, M.grades.findIndex((g) => g.g === M.grade))) / W0; view.scrollLeft = map.clientWidth * x0 - view.clientWidth / 2;
    return () => ro.disconnect();
  } };

  const CSS = `
.st2-seg { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
.st2-seg button { font: inherit; font-weight: 700; font-size: 1.02rem; padding: 9px 18px; border-radius: 999px; border: 2px solid #b5daf5; background: #fff; color: #10243a; cursor: pointer; }
.st2-seg button.on { background: #0b74d1; border-color: #0b74d1; color: #fff; }
.st2-seg button:focus-visible, .st2-node:focus-visible, .st2-card a:focus-visible, .st2-info a:focus-visible { outline: 3px solid #ff9d2e; outline-offset: 2px; }
.st2-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 480px), 1fr)); gap: 18px; }
.st2-card { background: #fff; color: #10243a; border: 1.5px solid #cfe5f5; border-top: 7px solid var(--ac); border-radius: 18px; padding: 18px 22px; box-shadow: 0 6px 18px rgba(10,70,130,.1); display: flex; flex-direction: column; min-width: 0; }
.st2-un { color: var(--ac); font-weight: 800; text-decoration: none; font-size: 1rem; } .st2-un:hover { text-decoration: underline; }
.st2-card h3 { margin: 4px 0 8px; font-family: var(--title); font-weight: 400; font-size: 1.55rem; }
.st2-tx { margin: 0 0 8px; font-size: 1.1rem; line-height: 1.75; word-break: keep-all; overflow-wrap: anywhere; }
.st2-src { margin: 0; font-size: .86rem; color: #4a6178; line-height: 1.5; overflow-wrap: anywhere; } .st2-src a { color: #0a63b8; }
.st2-job { margin-top: auto; background: #e9f5fd; border-radius: 14px; padding: 13px 16px; } .st2-src + .st2-job { margin-top: auto; } .st2-card > .st2-src { margin-bottom: 14px; }
.st2-job h4 { margin: 0 0 6px; font-size: 1.16rem; display: flex; align-items: center; gap: 8px; } .st2-job h4 span { background: #0b74d1; color: #fff; font-size: .85rem; border-radius: 999px; padding: 3px 11px; }
.st2-job p { margin: 0 0 7px; line-height: 1.65; font-size: 1.04rem; word-break: keep-all; } .st2-job .st2-ask { font-weight: 700; color: #0a4f94; } .st2-job .st2-src { font-size: .86rem; margin: 0; }
.st2-top { display: flex; flex-wrap: wrap-reverse; align-items: flex-end; gap: 14px 22px; margin-bottom: 14px; } .st2-say { flex: 3 1 290px; min-width: 0; }
.st2-pic { flex: 2 1 250px; min-width: 0; border-radius: 16px; overflow: hidden; border: 5px solid #fffaf0; box-shadow: 0 5px 14px rgba(90,60,20,.22); background: #f6ecd8; } .st2-pic img { display: block; width: 100%; height: auto; aspect-ratio: 600 / 420; object-fit: cover; }
.st2-wrap { display: grid; grid-template-columns: minmax(0, 1fr) 330px; gap: 18px; align-items: start; }
.st2-sea { overflow-x: auto; overflow-y: hidden; border-radius: 26px; border: 5px solid #fff6e0; box-shadow: 0 8px 22px rgba(60,90,80,.2); background: linear-gradient(165deg, #d3f2ea, #b2e3da 55%, #97d3cb); scrollbar-width: thin; }
.st2-map { --k: 1; position: relative; min-width: 860px; aspect-ratio: 960 / 790; } .st2-lines { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.st2-col h3 { position: absolute; top: calc(12px * var(--k)); transform: translateX(-50%); margin: 0; white-space: nowrap; font-family: var(--title); font-weight: 400; font-size: max(1.15rem, calc(21px * var(--k))); line-height: 1.2; color: #5a3410; background: linear-gradient(180deg, #f6d9a4, #e6b872); border: 2px solid #c08a48; border-radius: 10px; padding: 5px 20px; box-shadow: 0 4px 0 #a8743a; }
.st2-node { font: inherit; position: absolute; z-index: 1; width: calc(150px * var(--k)); transform: translate(-50%, calc(-46px * var(--k))); display: flex; flex-direction: column; align-items: center; padding: 0; border: 0; background: none; color: #10243a; cursor: pointer; border-radius: 22px; }
.st2-land { position: relative; display: block; width: calc(130px * var(--k)); height: calc(84px * var(--k)); transition: transform .25s; } .st2-isle { display: block; width: 100%; height: 100%; overflow: visible; }
.st2-land img { position: absolute; left: 50%; top: calc(-10px * var(--k)); width: calc(70px * var(--k)); height: calc(70px * var(--k)); margin-left: calc(-35px * var(--k)); object-fit: cover; border-radius: 50%; border: 4px solid #fffaf0; box-shadow: 2px 5px 8px rgba(70,50,15,.35); background: #fff6e0; }
.st2-flag { position: absolute; left: calc(110px * var(--k)); top: calc(-8px * var(--k)); min-width: 34px; padding: 2px 9px 2px 7px; text-align: center; background: var(--ac); color: #fff; font-size: 1.05rem; line-height: 1.35; border-radius: 2px 7px 7px 2px; box-shadow: 1px 2px 4px rgba(40,30,10,.3); } .st2-flag::before { content: ''; position: absolute; left: -4px; top: -4px; width: 4px; height: calc(56px * var(--k)); border-radius: 3px; background: linear-gradient(90deg, #b98a55, #7a5229); }
.st2-name { position: relative; margin-top: calc(-11px * var(--k)); max-width: calc(148px * var(--k)); padding: 4px 9px 5px; background: #fff; border: 2px solid #ead9b8; border-radius: 11px; font-weight: 800; font-size: max(16px, calc(16.500px * var(--k))); line-height: 1.22; text-align: center; word-break: keep-all; text-wrap: balance; box-shadow: 0 3px 6px rgba(60,50,20,.2); }
.st2-node:hover .st2-land { transform: translateY(-4px); } .st2-node.dim { opacity: .42; } .st2-node.me { z-index: 2; } .st2-node.me .st2-land { transform: translateY(-5px) scale(1.06); } .st2-node.me .st2-name { background: #ffe58a; border-color: #d88a00; box-shadow: 0 0 0 4px rgba(255,190,50,.5), 0 4px 8px rgba(60,50,20,.25); }
.st2-node.pre .st2-name { background: #fff2dc; border-color: #e3bd86; } .st2-node.nxt .st2-name { background: #e4f8e4; border-color: #9fd0a6; } .st2-node.pre.near .st2-name { background: #ffe6bd; border-color: #b05a00; } .st2-node.nxt.near .st2-name { background: #cdf2d3; border-color: #11804f; }
.st2-b0, .st2-b1, .st2-bs, .st2-ba, .st2-bb { fill: none; stroke-linecap: round; stroke-linejoin: round; } .st2-b0.base { stroke: #b48a52; stroke-width: 8; opacity: .42; } .st2-b1.base { stroke: #fff4d8; stroke-width: 5; opacity: .85; } .st2-b0.thin { stroke: none; } .st2-b1.thin { stroke: #a87a42; stroke-width: 3; stroke-dasharray: 2 8; opacity: .75; }
.st2-b0.fpre, .st2-b0.fnxt { stroke: #fff; stroke-width: 6; opacity: .4; } .st2-b1.fpre { stroke: #b05a00; stroke-width: 3; stroke-dasharray: 9 7; opacity: .5; } .st2-b1.fnxt { stroke: #11804f; stroke-width: 3.500; stroke-dasharray: .1 9; opacity: .6; }
.st2-bs { stroke: #1d5f5a; stroke-width: 16; opacity: .2; transform: translate(2px, 5px); } .st2-ba.pre { stroke: #7b4310; stroke-width: 17; stroke-linecap: butt; } .st2-bb.pre { stroke: #eeab5b; stroke-width: 13; stroke-linecap: butt; stroke-dasharray: 7 2.500; }
.st2-ba.nxt { stroke: #0f6b41; stroke-width: 18; stroke-dasharray: .1 20; } .st2-bb.nxt { stroke: #a4e39b; stroke-width: 12; stroke-dasharray: .1 20; } .st2-bh { stroke: #fff; stroke-width: 2.500; stroke-linejoin: round; paint-order: stroke; } .st2-bh.pre { fill: #9a4a00; } .st2-bh.nxt { fill: #0b5c38; }
.st2-new { animation: st2in .45s ease-out; } @keyframes st2in { from { opacity: 0; } } .st2-boat { position: absolute; left: 91.500%; top: 21%; width: calc(92px * var(--k)); transform: translate(-50%, -50%); animation: st2bob 5s ease-in-out infinite; } @keyframes st2bob { 50% { transform: translate(-50%, -58%) rotate(-3deg); } }
.st2-map.still *, body.lite .st2-map * { animation: none !important; transition: none !important; } @media (prefers-reduced-motion: reduce) { .st2-map * { animation: none !important; transition: none !important; } }
.st2-swipe { display: none; margin: 0 0 8px; color: #5b4a2c; font-weight: 700; }
.st2-info { background: #fffdf7; color: #10243a; border: 2px solid #ecdcbb; border-radius: 18px; padding: 16px 18px; box-shadow: 0 6px 18px rgba(90,70,30,.14); min-width: 0; }
.st2-ih { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; } .st2-info h3 { margin: 0 0 8px; font-size: 1.28rem; line-height: 1.35; word-break: keep-all; } .st2-info h3 a { color: #10243a; } .st2-x { flex: none; width: 44px; height: 44px; margin: -8px -8px 0 0; border: 0; border-radius: 50%; background: #f6ead0; color: #5a3410; font-size: 1.1rem; cursor: pointer; } .st2-x:focus-visible { outline: 3px solid #ff9d2e; }
.st2-info h4 { display: flex; align-items: center; gap: 10px; margin: 16px 0 10px; padding: 6px 12px; border-radius: 10px; font-size: 1.06rem; } .st2-info h4.pre { background: #fff0d4; color: #7a4200; } .st2-info h4.nxt { background: #dcf6e0; color: #0b5c38; } .st2-info svg { flex: none; width: 66px; height: 22px; }
.st2-info ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; } .st2-info li { border-left: 5px solid var(--ac, #c9a569); padding-left: 11px; word-break: keep-all; }
.st2-to { font-weight: 800; color: #0a4f94; } .st2-sec { display: block; font-size: .98rem; color: #4a4638; } .st2-info li p { margin: 3px 0; line-height: 1.55; } .st2-info li small { display: block; color: #5d5746; font-size: .92rem; } .st2-act { display: inline-block; margin-top: 4px; font-size: .98rem; font-weight: 700; color: #0a63b8; }
.st2-none { margin: 0; color: #3f4a52; line-height: 1.6; word-break: keep-all; } .st2-info .st2-key { margin-top: 12px; gap: 8px; } .st2-info .st2-key li { display: flex; align-items: center; gap: 10px; border: 0; padding: 8px 12px; border-radius: 10px; font-weight: 700; } .st2-key .pre { background: #fff0d4; color: #7a4200; } .st2-key .nxt { background: #dcf6e0; color: #0b5c38; }
.st2-info .st2-ar { margin-top: 14px; gap: 7px; } .st2-info .st2-ar li { border: 0; padding: 0; display: flex; align-items: center; gap: 9px; } .st2-ar li::before { content: ''; width: 22px; height: 15px; border-radius: 2px 5px 5px 2px; background: var(--ac); border-left: 4px solid #8a5f35; }
@media (max-width: 1180px) { .st2-wrap { grid-template-columns: minmax(0, 1fr); } .st2-wrap:has(.st2-info.on) { padding-bottom: 42vh; } .st2-info.on { position: fixed; left: 12px; right: 12px; bottom: 10px; z-index: 40; max-width: 760px; margin: 0 auto; max-height: 42vh; overflow: auto; overscroll-behavior: contain; box-shadow: 0 -4px 26px rgba(60,50,20,.36); } .st2-info.on .st2-ih { position: sticky; top: -16px; z-index: 1; margin: -16px -18px 8px; padding: 14px 18px 4px; background: #fffdf7; } }
@media (max-width: 1000px) { .st2-swipe { display: block; } } @media (max-width: 860px) { .st2-card { padding: 15px 16px; } }
`;
})();
