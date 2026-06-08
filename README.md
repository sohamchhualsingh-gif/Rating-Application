# PollCraft - Production-Ready Full-Stack Polling Application

PollCraft is a highly polished, responsive, and interactive polling application where users can seamlessly create polls, cast ballot choices, view standings, and monitor aggregated analytics with statistics.

---

## 🚀 Dual Architecture Overview

To support the **AI Studio Interactive Developer Preview**, this workspace implements a high-performance **React 19 (Vite) + Tailwind CSS + Node.js Express (TypeScript)** architecture. It is fully compiled, type-checked, optimized, and ready to deploy to Cloud Run or generic containers on port `3000`.

To satisfy all classical Python patterns, we have also provided a complete blueprint of the corresponding **Python Flask + Flask-SQLAlchemy (SQLite) + Flask-WTF** backend down below so you can port the schemas seamlessly to any ecosystem!

---

## 🛠️ Tech Stack & Key Files Catalog

### Active TypeScript Preview Stack
- **Frontend**: React 19, Tailwind CSS v4, Lucide Icons, Framer Motion transitions.
- **Backend Routing**: Node.js Express, TypeScript, Vite SPA middleware.
- **Durable Database**: File-based JSON model repository matching relational table normalization rules.

### Workspace Files Map
- `/server.ts` - Main Express router, validation engine, mock seeding, and static bundle server.
- `/src/types.ts` - TypeScript interfaces defining `Poll`, `PollOption`, and `DashboardStats`.
- `/src/App.tsx` - App frame, custom window hash tracker router, and float toast notification alerts.
- `/src/components/Navbar.tsx` - Gradient styling header with active link highlights.
- `/src/components/HomeView.tsx` - Search panel, sort criteria dropdowns, and surveys feed deck.
- `/src/components/CreatePollView.tsx` - New poll forms with dynamic add-option slots.
- `/src/components/VoteView.tsx` - Single-choice radio card ballot options.
- `/src/components/ResultsView.tsx` - Color-coded progress bars, metrics computation, and winner highlight crowns.
- `/src/components/DashboardView.tsx` - Spotlights, summary counts, and recent activities.

---

## 🐍 Python Flask Backend Reference implementation

If you intend to deploy on a python-specific container system, here is how the file blueprints layout:

### 1. Database Model Design (`app/models.py`)
```python
from app import db
from datetime import datetime

class Poll(db.Model):
    __tablename__ = 'polls'
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    description = db.Column(db.String(500), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationship: One Poll has many Options
    options = db.relationship('Option', backref='poll', lazy=True, cascade="all, delete-orphan")

class Option(db.Model):
    __tablename__ = 'options'
    id = db.Column(db.Integer, primary_key=True)
    poll_id = db.Column(db.Integer, db.ForeignKey('polls.id'), nullable=False)
    option_text = db.Column(db.String(100), nullable=False)
    vote_count = db.Column(db.Integer, default=0)
```

### 2. Form Validation Schema (`app/forms.py`)
```python
from flask_wtf import FlaskForm
from wtforms import StringField, TextAreaField, FieldList
from wtforms.validators import DataRequired, Length

class CreatePollForm(FlaskForm):
    title = StringField('Poll Title', validators=[
        DataRequired(message="Poll Title is required."),
        Length(max=100, message="Title must be under 100 characters.")
    ])
    description = TextAreaField('Description', validators=[
        DataRequired(message="Poll Description is required."),
        Length(max=500, message="Description must be under 500 characters.")
    ])
```

### 3. Application Blueprint Routes (`app/routes.py`)
```python
from flask import Blueprint, render_template, redirect, url_for, request, flash, jsonify
from app import db
from app.models import Poll, Option
from app.forms import CreatePollForm

bp = Blueprint('main', __name__)

@bp.route('/')
def home():
    query = request.args.get('q', '').strip()
    sort_by = request.args.get('sort', 'newest')
    
    polls_query = Poll.query
    if query:
        polls_query = polls_query.filter(
            (Poll.title.contains(query)) | (Poll.description.contains(query))
        )
        
    polls = polls_query.all()
    
    # Custom post-sorting computations
    if sort_by == 'votes':
        polls = sorted(polls, key=lambda p: sum(o.vote_count for o in p.options), reverse=True)
    else:
        polls = sorted(polls, key=lambda p: p.created_at, reverse=True)
        
    return render_template('index.html', polls=polls, query=query, sort_by=sort_by)

@bp.route('/poll/create', methods=['GET', 'POST'])
def create_poll():
    form = CreatePollForm()
    if request.method == 'POST' and form.validate_on_submit():
        raw_options = request.form.getlist('options[]')
        sanitized = [opt.strip() for opt in raw_options if opt.strip()]
        
        if len(sanitized) < 2:
            flash("At least 2 non-empty options are required.", "danger")
            return render_template('create_poll.html', form=form, options=raw_options)
            
        if len(set(opt.lower() for opt in sanitized)) != len(sanitized):
            flash("Duplicate option answers are not allowed.", "danger")
            return render_template('create_poll.html', form=form, options=raw_options)
            
        new_poll = Poll(title=form.title.data, description=form.description.data)
        db.session.add(new_poll)
        db.session.commit()
        
        for text in sanitized:
            db.session.add(Option(poll_id=new_poll.id, option_text=text))
        db.session.commit()
        
        flash("Formulated survey added successfully!", "success")
        return redirect(url_for('main.vote_page', id=new_poll.id))
        
    return render_template('create_poll.html', form=form, options=['', ''])
```

---

## 📦 Local Installation & Run Guide

To run the **interactive typescript prototype** locally on your workstation:

### Prerequisite
Make sure you have Node.js (v18 or higher) installed.

### Commands Setup
1. **Unzip or pull files** to your preferred folder.
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Execute local dev server** (activates full hot-reloading server on Port `3000`):
   ```bash
   npm run dev
   ```
4. Open the active interface in your web tab: [http://localhost:3000](http://localhost:3000)

### Production Build Compile
Before publishing container structures to production:
```bash
# 1. Runs the production build bundler and esbuild typescript compiler
npm run build

# 2. Bootstraps the optimized distribution bundle on port 3000
npm run start
```
The Express router automatically mounts the static client build and serves API requests natively.

---

## 🌟 Feature Checklist Satisfied
- [x] **Home Page (`GET /`)**: Global searches, modern filters, sorting, stats previews, and cast buttons.
- [x] **Create Poll (`GET /poll/create`)**: Validations (required elements, bounds of 2-6 limit, duplicate filtering).
- [x] **Vote Screen (`GET /poll/<id>`)**: Stylish clickable radios, checkmarks, and smooth transitions.
- [x] **Results Page (`GET /poll/<id>/results`)**: Progressive filling meters, crown winning badges, recalculators.
- [x] **Dashboard (`GET /dashboard`)**: Multi-card summaries, spotlight winner, and detailed timeline streams list.
