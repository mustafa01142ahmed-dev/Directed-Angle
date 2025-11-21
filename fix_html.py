import os
import re

file_path = 'c:/Users/DECRYPT/Desktop/math-angles-site/index.html'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Find the second DOCTYPE
first_doctype = content.find('<!DOCTYPE html>')
second_doctype = content.find('<!DOCTYPE html>', first_doctype + 1)

if second_doctype != -1:
    # Keep only from second doctype
    new_content = content[second_doctype:]
else:
    # If not found, maybe the file is already fixed? 
    # But based on my view, it is corrupted.
    # If only one doctype, assume it's the one at the start and the file is just missing the quiz.
    # But I saw the corruption.
    print("Warning: Second DOCTYPE not found. Checking if file starts with DOCTYPE.")
    new_content = content

# Dedent
# Find the indentation of the first line (DOCTYPE)
match = re.match(r'^(\s*)<!DOCTYPE html>', new_content)
if match:
    indent = match.group(1)
    if indent:
        print(f"Removing indentation: {len(indent)} spaces")
        lines = new_content.splitlines()
        dedented_lines = []
        for line in lines:
            if line.startswith(indent):
                dedented_lines.append(line[len(indent):])
            else:
                dedented_lines.append(line)
        new_content = '\n'.join(dedented_lines)

# Add Quiz Section
quiz_section = '''
        <section id="quiz" class="quiz-section">
            <div class="container">
                <div class="section-title">
                    <h3>اختبر نفسك</h3>
                    <p>تحدَّ معلوماتك في الزوايا الموجهة</p>
                </div>
                <div class="quiz-container">
                    <div class="quiz-card" id="quizCard">
                        <div class="question-box">
                            <h4 id="questionText">السؤال 1: ما هو قياس الزاوية القائمة؟</h4>
                            <div class="options-grid" id="optionsGrid">
                                <!-- Options will be injected here -->
                            </div>
                        </div>
                        <div class="quiz-controls">
                            <button id="nextQuestionBtn" class="btn btn-primary hidden">السؤال التالي</button>
                            <div id="scoreDisplay" class="score-display hidden">النتيجة: <span id="scoreValue">0</span>/5</div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
'''

# Insert quiz before </main>
if '</main>' in new_content:
    new_content = new_content.replace('</main>', quiz_section + '\n        </main>')
else:
    print("Error: </main> tag not found.")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(new_content)

print("File fixed and Quiz section added.")
