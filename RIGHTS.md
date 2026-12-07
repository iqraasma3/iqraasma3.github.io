# Rights record for hosted classical texts

Site: https://iqraasma3.github.io/  (maintained by Adam)
Last updated: 2026-12-07

## Policy

Only classical matn is hosted: the author died before 1900 and the edition has no modern tahqiq, commentary or publisher notice that cannot be removed. Books with a modern editor or a modern author are not hosted; the site shows a link to the book's page on shamela.ws instead.

Digital text source: Shamela4_Full_DB (https://huggingface.co/datasets/AuthenticIlm/Shamela4_Full_DB), derived from al-Maktaba al-Shamela. Its page says the original texts are public domain, that "compilation and digitization rights belong to their respective owners", and that terms of use are "research and personal use" with respect for editors and publishers. Its MIT tag is NOT treated as permission to redistribute. For that reason the hosted set is kept as small as possible and every book is checked individually.

## Hosted

| Book | Author (death) | Edition | Source | What was stripped | Decision |
|---|---|---|---|---|---|
| البداية والنهاية | ابن كثير (774 هـ) | مطبعة السعادة، القاهرة، 1348-1358 هـ (no modern editor; Shamela id 23708) | yousuf-library / Shamela4 | First 3 pages of vol. 1 replaced by a placeholder (title page, bookseller quotation, publisher note). Footnotes already absent in the data. | Hosted |
| تفسير الجلالين | المحلي (864 هـ) والسيوطي (911 هـ) | دار الحديث، القاهرة (no editor named; Shamela id 12876) | Shamela4 | Nothing needed: text starts at سورة الفاتحة, no front matter, no footnotes. Checked first and last pages and every page matching editor words (all are tajweed/grammar uses of "تحقيق"). | Hosted |
| زاد المعاد في هدي خير العباد | ابن القيم (751 هـ) | مؤسسة الرسالة، بيروت — مكتبة المنار الإسلامية، الكويت (OpenITI Shamela0021713) | OpenITI/Shamela | Page markers kept as ج/ص, chapter headings from the source index, no footnotes or editor matter in the data | Hosted 2026-12-07 — see the note below on this edition |
| الشفا بتعريف حقوق المصطفى | القاضي عياض (544 هـ) | دار الفيحاء، عمان (OpenITI Shamela0023645) | OpenITI/Shamela | No publisher foreword, no biography section, no hashiya in the data | Hosted 2026-12-07 (replaces the removed دار الفكر 1988 edition) |

## Removed from hosting (link to shamela.ws only)

| Book | Author (death) | Edition | Reason |
|---|---|---|---|
| السيرة النبوية لابن هشام | 213 هـ | ت السقا والإبياري وشلبي، الحلبي 1955 | Modern editors (d. 1969, 1993) |
| الشمائل المحمدية | الترمذي 279 هـ | ت الجليمي | Modern editor |
| دلائل النبوة | البيهقي 458 هـ | ت قلعجي، دار الكتب العلمية 1985 | Modern editor |
| عيون الأثر | ابن سيد الناس 734 هـ | تعليق إبراهيم رمضان، دار القلم 1993 | Modern editor notes |
| الطبقات الكبرى | ابن سعد 230 هـ | ت محمد عبد القادر عطا، العلمية 1990 | Modern editor |
| الأذكار | النووي 676 هـ | ت الأرنؤوط | Modern editor |
| الكلم الطيب | ابن تيمية 728 هـ | ت الجميلي | Modern editor |
| الوابل الصيب | ابن القيم 751 هـ | ط دار الحديث (ed. سيد إبراهيم) | Modern editor |
| عمدة الأحكام | المقدسي 600 هـ | ت محمود الأرناؤوط | Modern editor, study and notes |
| الأدب المفرد | البخاري 256 هـ | ت فؤاد عبد الباقي (d. 1968) | Modern editor |
| رياض الصالحين | النووي 676 هـ | ت ماهر الفحل | Living editor; مقدمة المحقق inside the text |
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

## Note on زاد المعاد (2026-12-07)

The hosted text comes from OpenITI record Shamela0021713, whose edition line names مؤسسة الرسالة، بيروت — مكتبة المنار الإسلامية، الكويت. That is the same publisher family as the ت شعيب وعبد القادر الأرنؤوط edition that was removed earlier. The data carries no footnotes or editor front matter, but the text itself may be the collated text of that tahqiq. This is recorded here as an open question rather than a settled decision: either accept it as matn with the notes removed, or take زاد المعاد back off hosting until a plain edition is found.
