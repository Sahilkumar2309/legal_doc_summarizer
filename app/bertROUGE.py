from tabulate import tabulate
from evaluation.rouge_bert import compute_rouge_l, compute_bertscore

reference_summary = [
    '''In this instance, the Indian Supreme Court was examining the constitutional validity of the Preventive Detention Act, 1950, which provides for preventive detention in certain circumstances. The petitioner claimed that the Act was violative of his fundamental rights to life and liberty guaranteed under Articles 21 and 22 of the Indian Constitution.\n\nThe Court held that, although the Act did not contain the right to life, it was implicit in the right to personal liberty. The Court, however, also observed that the Act contained certain safeguards, such as the requirement that the detaining authority must communicate to the detenu the reasons for his detention, and the power of an advisory board to review the detention order.\n\nThe Court also held that the Act was not violative of the petitioner's right to move the court under Article 32 of the Indian Constitution, as the petitioner had not been denied an opportunity to make a representation against his detention order. However, the Court held that section 14 of the Act, which prohibited the disclosure of the reason for detention to the court, was in conflict with Part III of the Constitution, and thus section 14 was declared void under Article 13(2).\n\nIn conclusion, the Court declared the constitutional validity of the Preventive Detention Act with certain limitations. The case is important in that it established the relationship between the right to life and personal liberty and the state’s power to detain a person without a trial.'''
]

generated_chatgpt = [
    '''The case of A.K. Gopalan v. State of Madras (1950) is one of the earliest and most significant decisions of the Supreme Court of India interpreting fundamental rights under the Constitution. A.K. Gopalan, a communist leader, challenged his detention under the Preventive Detention Act, 1950, by filing a writ of habeas corpus under Article 32. He argued that the Act violated his fundamental rights under Articles 13, 19, 21, and 22, and that his detention was therefore unconstitutional. The Supreme Court, by a majority, upheld the validity of the Preventive Detention Act, except for Section 14. The Court held that Article 19, which guarantees certain freedoms, does not apply to laws relating directly to preventive detention. According to the majority, each fundamental right operates in its own distinct field, and a law depriving personal liberty need only satisfy the requirements of Article 21 and Article 22, not Article 19. 
Interpreting Article 21, the Court ruled that the phrase “procedure established by law” means a procedure laid down by a validly enacted law, and not the broader American concept of “due process of law.” As a result, the Court rejected the argument that principles of natural justice must necessarily be read into Article 21. However, the Court struck down Section 14 of the Act as unconstitutional because it prevented the detenu from disclosing grounds of detention before a court, violating Article 22(5). Since this provision was severable, the remainder of the Act remained valid. The judgment laid down a narrow interpretation of personal liberty, later expanded in subsequent constitutional jurisprudence.'''
]

generated_gemini = [
    '''The landmark case of A.K. Gopalan v. The State of Madras (1950) addressed the constitutionality of the Preventive Detention Act, 1950, where the Supreme Court in a majority opinion held that Articles 19, 21, and 22 of the Indian Constitution operated independently of each other (pp. 4, 16). The Court narrowly interpreted "personal liberty" in Article 21 as freedom from physical restraint, distinct from the broader freedoms in Article 19, such as freedom of movement throughout India (pp. 4, 16). It defined "procedure established by law" as positive, state-made law, rejecting the American "due process" standard which allows judicial review of the law's reasonableness (pp. 6, 17, 19). The majority upheld the Act as valid, determining that preventive detention legislation was a normal function of the legislature envisioned by the Constitution, but it did strike down Section 14 as unconstitutional because it prohibited a detenu from disclosing the grounds of their detention to a court, thereby infringing on the right to make a representation under Article 22(5) (pp. 3-4, 30-31). The decision also featured a powerful dissent from Justice Fazl Ali, who advocated for a holistic reading of fundamental rights where the articles could overlap and include principles of natural justice.'''
]

generated_perplexity = [
    '''In A.K. Gopalan v. State of Madras (1950), a communist leader challenged his preventive detention under the Preventive Detention Act, 1950, arguing that it violated fundamental rights under Articles 13, 19, 21, and 22. The Supreme Court, by a 4:2 majority, upheld the Act’s constitutional validity except Section 14. The majority held that Article 19 rights (including freedom of movement) apply only to free citizens and do not control laws of preventive detention, which must instead satisfy Articles 21 and 22. They distinguished “personal liberty” in Article 21 from the specific right to move freely in Article 19(1)(d), and interpreted “procedure established by law” as procedure laid down by a validly enacted law, not the broader American “due process” concept incorporating natural justice. Article 22 was treated as a special code on preventive detention, prescribing minimum safeguards such as time limits, advisory boards, and communication of grounds, and provisions like Sections 3, 7, 11, and 12 of the Act were upheld within this framework. However, the entire Court struck down Section 14, which barred disclosure of the detention grounds and the detenu’s representation to courts, as inconsistent with Article 22(5) and therefore void. In dissent, Fazl Ali and Mahajan JJ argued that preventive detention directly infringes the freedom of movement in Article 19(1)(d), that Article 22 is not a complete code, and that Section 12 also violated Article 22(7), rendering Gopalan’s detention illegal.'''
]

generated_legal_assist = [
    '''In this case, the Indian Supreme Court was considering the constitutional validity of the Preventive Detention Act, 1950, which allows for detention without trial under certain circumstances. The petitioner argued that the Act violated his fundamental rights to life and personal liberty as guaranteed by Articles 21 and 22 of the Indian Constitution.\n\nThe Court held that while the Act did not explicitly provide for the right to life, it was implicit in the provision for personal liberty. However, the Court also noted that the Act provided for certain safeguards, such as the requirement for the detaining authority to communicate the grounds for detention to the detainee and the power of an advisory board to review the detention order.\n\nThe Court further held that the Act did not violate the petitioner's right to move the court under Article 32 of the Constitution, as the petitioner had not been prevented from making a representation against his detention order. However, the Court found that section 14 of the Act, which prevented the disclosure of the grounds for detention to the court, was inconsistent with Part III of the Constitution and was therefore void under Article 13(2).\n\nOverall, the Court upheld the constitutional validity of the Preventive Detention Act, subject to certain limitations. The case is significant in that it clarified the relationship between the right to life and personal liberty and the power of the state to detain individuals without trial under certain circumstances.'''
]

rouge1 = compute_rouge_l(reference_summary, generated_chatgpt)
bert1 = compute_bertscore(reference_summary, generated_chatgpt)

print("Chat GPT")
print(rouge1)
print(bert1)

table = [
    ["ROUGE-L",
    round(rouge1["precision"], 4),
    round(rouge1["recall"], 4),
    round(rouge1["f1"], 4)],

    ["BERTScore",
    round(bert1["bertscore_precision"], 4),
    round(bert1["bertscore_recall"], 4),
    round(bert1["bertscore_f1"], 4)]
]

headers1 = ["Metric", "Precision", "Recall", "F1"]

print(tabulate(table, headers=headers1, tablefmt="grid"))

rouge2 = compute_rouge_l(reference_summary, generated_gemini)
bert2 = compute_bertscore(reference_summary, generated_gemini)
print()
print("Gemini")
print(rouge2)
print(bert2)

table = [
    ["ROUGE-L",
    round(rouge2["precision"], 4),
    round(rouge2["recall"], 4),
    round(rouge2["f1"], 4)],

    ["BERTScore",
    round(bert2["bertscore_precision"], 4),
    round(bert2["bertscore_recall"], 4),
    round(bert2["bertscore_f1"], 4)]
]

headers2 = ["Metric", "Precision", "Recall", "F1"]

print(tabulate(table, headers=headers2, tablefmt="grid"))


rouge3 = compute_rouge_l(reference_summary, generated_perplexity)
bert3 = compute_bertscore(reference_summary, generated_perplexity)
print()
print("Perplexity")
print(rouge3)
print(bert3)

table = [
    ["ROUGE-L",
    round(rouge3["precision"], 4),
    round(rouge3["recall"], 4),
    round(rouge3["f1"], 4)],

    ["BERTScore",
    round(bert3["bertscore_precision"], 4),
    round(bert3["bertscore_recall"], 4),
    round(bert3["bertscore_f1"], 4)]
]

headers3 = ["Metric", "Precision", "Recall", "F1"]

print(tabulate(table, headers=headers3, tablefmt="grid"))


print()
print("Legal Assist")
print(rouge3)
print(bert3)

rouge4 = compute_rouge_l(reference_summary, generated_legal_assist)
bert4 = compute_bertscore(reference_summary, generated_legal_assist)
table = [
    ["ROUGE-L",
    round(rouge4["precision"], 4),
    round(rouge4["recall"], 4),
    round(rouge4["f1"], 4)],

    ["BERTScore",
    round(bert4["bertscore_precision"], 4),
    round(bert4["bertscore_recall"], 4),
    round(bert4["bertscore_f1"], 4)]
]

headers3 = ["Metric", "Precision", "Recall", "F1"]

print(tabulate(table, headers=headers3, tablefmt="grid"))