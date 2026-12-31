"""Write credits.html: where the course comes from, its license, and other people's work in it."""
import chrome
import course
import words
from words import say

BODY = """<section id="where-it-comes-from">
<h2>Where it comes from</h2>
<p>This course follows the order of topics of <cite>Discrete-Time Signal Processing</cite> by Alan V. Oppenheim and Ronald W. Schafer (Prentice Hall, 1989). It’s a wonderful book, and this isn’t an official companion to it: neither the authors nor the publisher have anything to do with this course.</p>
<p>The phone line, its customers, the words, the figures, the labs, and the programs are our own. No text or figure from the book is in here.</p>
</section>
<section id="license">
<h2>License</h2>
<p>Our own text, figures, labs, films, and programs are under the <a href="{source}/blob/main/LICENSE">MIT + No Capture License</a>, MITNC-1.1 for short. You may use them, change them, share them, and even sell what you make of them, as long as the copyright notice and the whole license travel with them. One group is left out: certain companies that train AI models on other people’s public work, and the license says exactly which. So it isn’t an “open source” license in the official sense.</p>
<p>It would be kind of you to say where things come from: “The Phone Line”, from estacouveflor.com. (Copies shared earlier under CC BY-NC 4.0 and the MIT License stay under those.)</p>
</section>
<section id="the-voices">
<h2>The voices</h2>
<p>The callers you hear aren’t real people. Their voices, and the one that tells the films, were generated with <a href="https://github.com/k2-fsa/OmniVoice">OmniVoice</a>. Its weights are under CC BY-NC, so the voices are for non-commercial use only, and so is every page or film as long as they’re in it.</p>
<p>Built with Higgs Materials licensed from Boson AI USA, Inc., Copyright Boson AI USA, Inc., All Rights Reserved, and Meta Llama 3 licensed under the Meta Llama 3 Community License, Copyright Meta Platforms, Inc., All Rights Reserved.</p>
</section>
<section id="other-peoples-work">
<h2>Other people’s work</h2>
<ul>
<li>The drawing code of the labs is adapted from the <a href="https://github.com/kaganin/iwrzwr-visual-archive">iwrzwr visual archive</a> by Kagan Yaldizkaya, MIT License.</li>
<li>The figures follow the <a href="https://github.com/cathrynlavery/diagram-design">diagram-design</a> skill, MIT License.</li>
<li>The formulas are set with <a href="https://katex.org/">KaTeX</a>, MIT License.</li>
<li>The Python that runs in the page is <a href="https://pyodide.org/">Pyodide</a>, Mozilla Public License 2.0, with <a href="https://www.python.org/">Python</a> itself inside, under the Python Software Foundation License.</li>
<li>The films are rendered with <a href="https://github.com/Tejashmakwana/motionmaxxing">motionmaxxing</a>, Apache License 2.0.</li>
<li>The fonts are <a href="https://fonts.google.com/specimen/Rubik">Rubik</a>, <a href="https://fonts.google.com/specimen/Literata">Literata</a>, and <a href="https://www.jetbrains.com/lp/mono/">JetBrains Mono</a>, all under the <a href="https://openfontlicense.org/">SIL Open Font License</a>.</li>
<li>The vegetable characters come from <a href="https://www.estacouveflor.com/">estacouveflor.com</a>, and they aren’t part of our license.</li>
</ul>
<p>The complete list, with every notice, is in <a href="{source}/blob/main/NOTICE">NOTICE</a>.</p>
</section>"""


def build():
    path = course.HOME / "credits.html"
    body = BODY if words.LANG == "en" else (words.KIT / words.LANG / "credits.html").read_text(encoding="utf-8")
    path.write_text(chrome.standalone("credits.html", say("Credits"), say("Whose ideas, whose voices, and what you may do with all of it."),
                                      body.format(source=chrome.SOURCE)), encoding="utf-8")
    print(path)


if __name__ == "__main__":
    build()
