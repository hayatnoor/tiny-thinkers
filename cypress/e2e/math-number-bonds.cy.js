// Number bonds (KG): whole on top, two parts below, one number missing.

const slotValue = ($display, slot) => {
  const text = $display.find(`.bond-${slot} text`).text().trim();
  return text === '?' ? null : Number(text);
};

function bondAnswer($display) {
  const whole = slotValue($display, 'whole');
  const left  = slotValue($display, 'left');
  const right = slotValue($display, 'right');
  if (whole === null) return left + right;
  return whole - (left === null ? right : left);
}

const buttonFor = ($btns, n) => [...$btns].find(b => Number(b.textContent) === n);

describe('Number Bonds (KG)', () => {
  beforeEach(() => {
    cy.visitApp('/');
    cy.selectGrade('KG');
    cy.contains('🔗 Number Bonds').click();
  });

  it('shows a bond with exactly one missing number and 4 choices', () => {
    cy.get('#quiz-screen').should('have.class', 'active');
    cy.get('.bond-circle').should('have.length', 3);
    cy.get('.bond-missing').should('have.length', 1).and('contain.text', '?');
    cy.get('#quiz-choices button').should('have.length', 4);
  });

  it('draws as many dots as each visible number', () => {
    cy.get('.bond-circle:not(.bond-missing)').each($c => {
      expect($c.find('.bond-dot').length).to.equal(Number($c.find('text').text()));
    });
  });

  it('the correct answer advances to question 2', () => {
    cy.get('#quiz-display').then($d => {
      cy.get('#quiz-choices button').then($btns => {
        cy.wrap(buttonFor($btns, bondAnswer($d))).click();
      });
    });
    cy.get('#quiz-label', { timeout: 2500 }).should('have.text', 'Question 2 of 10');
    cy.get('#quiz-progress-row .dot.done').should('have.length', 1);
  });

  it('a wrong answer stays on question 1', () => {
    cy.get('#quiz-display').then($d => {
      const answer = bondAnswer($d);
      cy.get('#quiz-choices button').then($btns => {
        cy.wrap([...$btns].find(b => Number(b.textContent) !== answer)).click();
      });
    });
    cy.get('#quiz-progress-row .dot.done').should('not.exist');
    cy.get('#quiz-label').should('have.text', 'Question 1 of 10');
  });

  it('generates valid bonds within 10, covering every missing position', () => {
    cy.window().then(win => {
      const seen = new Set();
      for (let i = 0; i < 500; i++) {
        const q = win.generateNumberBond({ wholeMax: 10 });
        seen.add(q.missing);
        expect(q.left + q.right === q.whole && q.whole <= 10 && q.left > 0 && q.right > 0, 'valid bond').to.be.true;
        expect(q.answer === q[q.missing] && new Set(q.choices).size === 4 && q.choices.includes(q.answer), 'valid choices').to.be.true;
      }
      expect([...seen].sort()).to.deep.equal(['left', 'right', 'whole']);
    });
  });

  it('Home returns to the KG menu', () => {
    cy.get('#quiz-screen .btn-icon').click();
    cy.get('#welcome').should('have.class', 'active');
  });
});
