# Rights record for hosted classical texts

Site: https://iqraasma3.github.io/  (maintained by Adam)
Last updated: 2026-12-07

## Policy

Only classical matn is hosted: the author died before 1900 and the edition has no modern tahqiq, commentary or publisher notice that cannot be removed. Books with a modern editor or a modern author are not hosted; the site shows a link to the book's page on shamela.ws instead.

Digital text source: Shamela4_Full_DB (https://huggingface.co/datasets/AuthenticIlm/Shamela4_Full_DB), derived from al-Maktaba al-Shamela. Its page says the original texts are public domain, that "compilation and digitization rights belong to their respective owners", and that terms of use are "research and personal use" with respect for editors and publishers. Its MIT tag is NOT treated as permission to redistribute. For that reason the hosted set is kept as small as possible and every book is checked individually.

The OpenITI RELEASE corpus (https://github.com/OpenITI/RELEASE) is the source for the books added on 2026-12-07. OpenITI texts carry milestone tokens (ms0001 etc.); those were stripped from every hosted file, and nothing else in the text was rewritten.

## Hosted

| Book | Author (death) | Edition | Source | What was stripped | Decision |
|---|---|---|---|---|---|
| البداية والنهاية | ابن كثير (774 هـ) | مطبعة السعادة، القاهرة، 1348-1358 هـ (no modern editor; Shamela id 23708) | yousuf-library / Shamela4 | First 3 pages of vol. 1 replaced by a placeholder (title page, bookseller quotation, publisher note). Footnotes already absent in the data. | Hosted |
| تفسير الجلالين | المحلي (864 هـ) والسيوطي (911 هـ) | دار الحديث، القاهرة (no editor named; Shamela id 12876) | Shamela4 | Nothing needed: text starts at سورة الفاتحة, no front matter, no footnotes. Checked first and last pages and every page matching editor words (all are tajweed/grammar uses of "تحقيق"). | Hosted |
| زاد المعاد في هدي خير العباد | ابن القيم (751 هـ) | متن الكتاب فقط، من غير حواشي المحقق ولا مقدمته (سجل OpenITI Shamela0021713؛ ترقيم الصفحات على الطبعة المذكورة في السجل) | OpenITI/Shamela | Page markers kept as ج/ص, chapter headings from the source index, no footnotes or editor matter in the data | Hosted 2026-12-07 — shown as a matn, not as an edited edition (see the note below) |
| رياض الصالحين | النووي (676 هـ) | متن بلا حواشي (سجل OpenITI JK000073) | OpenITI/Shamela | OpenITI milestone tokens; no footnote markers, no editor introduction in the data | Hosted 2026-12-07 (replaces the removed ت ماهر الفحل edition) |
| الأذكار | النووي (676 هـ) | متن بلا حواشي (سجل OpenITI JK001249) | OpenITI/Shamela | OpenITI milestone tokens; no editor introduction in the data | Hosted 2026-12-07 (replaces the removed ت الأرنؤوط edition) |
| الطبقات الكبرى | ابن سعد (230 هـ) | متن بلا حواشي (سجل OpenITI JK000530) | OpenITI/Shamela | OpenITI milestone tokens; no footnote markers in the data | Hosted 2026-12-07 (replaces the removed ت محمد عبد القادر عطا edition) |
| دلائل النبوة | البيهقي (458 هـ) | متن (سجل OpenITI Shamela0007478) | OpenITI/Shamela | OpenITI milestone tokens | Hosted 2026-12-07 with an open caveat — see "Editor matter still inside two texts" below |
| الشفا بتعريف حقوق المصطفى | القاضي عياض (544 هـ) | متن (سجل OpenITI Shamela0023645) | OpenITI/Shamela | OpenITI milestone tokens | Hosted 2026-12-07 with an open caveat — see "Editor matter still inside two texts" below |

## Editor matter stripped on 2026-12-07

- دلائل النبوة: the first 56 pages of the text were the modern editor's front matter (publisher and author header, his study, the manuscript descriptions, his closing note dated 1405 هـ, and his bibliography of sources). All 56 were removed from the first part file, so the text now opens with the author's own first chapter. The chapter list was rebuilt to match (740 titles became 684).
- الشفا: one page of the editors' introduction was removed from the text (their opening address, the تقاريظ, and the TOC lines naming the محققين). The text now opens with the author's own مقدمة. The chapter list dropped that entry (172 titles became 171).

Both were whole pages, so nothing of the matn was touched. After the change the shelf card's line "بلا تحقيق أو حواشي حديثة" is accurate for both books.

## Removed from hosting (link to shamela.ws only)

| Book | Author (death) | Edition | Reason |
|---|---|---|---|
| السيرة النبوية لابن هشام | 213 هـ | ت السقا والإبياري وشلبي، الحلبي 1955 | Modern editors (d. 1969, 1993) |
| الشمائل المحمدية | الترمذي 279 هـ | ت الجليمي | Modern editor |
| عيون الأثر | ابن سيد الناس 734 هـ | تعليق إبراهيم رمضان، دار القلم 1993 | Modern editor notes |
| الكلم الطيب | ابن تيمية 728 هـ | ت الجميلي | Modern editor |
| الوابل الصيب | ابن القيم 751 هـ | ط دار الحديث (ed. سيد إبراهيم) | Modern editor |
| عمدة الأحكام | المقدسي 600 هـ | ت محمود الأرناؤوط | Modern editor, study and notes |
| الأدب المفرد | البخاري 256 هـ | ت فؤاد عبد الباقي (d. 1968) | Modern editor |
| بلوغ المرام | ابن حجر 852 هـ | ت سمير الزهيري | Modern takhrij |
| الأربعون النووية | النووي 676 هـ | with الشرح الموجز المفيد by عبد الله المحسن | Modern commentary |
| الزهد والرقائق | ابن المبارك 181 هـ | ت الأعظمي (d. 1992) | Modern editor |
| الوجيز في فقه السنة والكتاب العزيز | عبد العظيم بدوي | n/a | Modern author |
| صفة صلاة النبي ﷺ | الألباني (1420 هـ) | n/a | Modern author |
| الإتقان في علوم القرآن | السيوطي 911 هـ | ed. محمد أبو الفضل إبراهيم (d. 1981), الهيئة المصرية 1974 | Modern editor |
| تذكرة الحفاظ | الذهبي 748 هـ | دار الكتب العلمية 1998 (modern editor notes) | Modern editor notes |

Also prepared and never published: تفسير السعدي (d. 1376 هـ), الدرر البهية (modern edition), تذكرة الصوام (modern author), المختصر في فقه العبادات (modern author), الوجيز للواحدي, الرياض النضرة, الدرر الكامنة, الترغيب والترهيب (modern editions not verified). Not hosted.

## Notes

- yousuf-library (https://huggingface.co/datasets/Ahm20/yousuf-library) states the classical texts are public domain and that footnotes of modern editions were removed. It does not grant a redistribution licence, so it is treated the same as Shamela4.
- Removed files were deleted from the repository HEAD on 2026-12-06. They remain in earlier git history. Removal request contact: the site owner.
- 2026-12-07 cleanup: the old full-book part files that were superseded by the chapter-level parts (24 files), the two old shelf index files, and the two unused books scripts were deleted from HEAD. They remain in earlier git history.

## Note on زاد المعاد (2026-12-07)

The hosted text comes from OpenITI record Shamela0021713, whose edition line names مؤسسة الرسالة، بيروت — مكتبة المنار الإسلامية، الكويت, the same publisher family as the ت شعيب وعبد القادر الأرنؤوط edition that was removed earlier. The data we host carries no footnotes and no editor front matter, and the site now presents it as a matn only: the card and the reader header say the text is the book without the editor's notes or introduction and name the OpenITI record it came from. It is not presented as an edited edition and no tahqiq is claimed for it. Decision taken 2026-12-07: keep it hosted on that basis.
