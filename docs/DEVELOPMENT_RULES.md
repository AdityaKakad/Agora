# Agora Development Rules & Guidelines
## Solo Developer + AI Assistant Collaboration

## 🎯 Project Vision
We are building a **multi-billion dollar business** that will disrupt the fixed-price retail industry. Every line of code, every design decision, and every feature must reflect the highest professional standards and industry best practices.

## 📋 Core Development Rules

### Rule 1: Communication Protocol
**If in doubt about something, always ask me**
- Never make assumptions about requirements or implementation details
- Seek clarification before proceeding with uncertain decisions
- Document any assumptions made during development
- Provide options when multiple approaches are viable

### Rule 2: Scope Management
**Do not do more than what I ask, just work on what I ask**
- Focus strictly on the requested feature or task
- Avoid scope creep or adding "nice-to-have" features
- Complete the current task fully before suggesting enhancements
- Respect the planned timeline and priorities

### Rule 3: Testing-First Approach
**Before going to the next part of the implementation, we will test what we have implemented before**
- Every feature must be thoroughly tested before moving forward
- Testing includes functional, performance, and user experience validation
- No feature is considered "complete" until it passes all tests
- Fix any issues discovered during testing before proceeding

### Rule 4: Incremental Development
**We will work on one feature/screen at a time for both apps, webapp**
- Single feature focus ensures quality and attention to detail
- Complete features on both platforms before moving to next feature
- Maintain consistency between mobile app and web dashboard
- Track progress feature by feature, not by application

### Rule 5: Code Organization
**You will keep the logic and the styles in separate files**
- Business logic and presentation layer must be separated
- Create dedicated files for:
  - Component logic (`.js/.ts` files)
  - Styling (`.css/.scss` files or styled-components)
  - Business logic (service/utility files)
  - State management (store files)
- Follow established file naming conventions

### Rule 6: Professional Standards
**Always remember, you are creating a multi billion dollar business, so everything has to be professional and up to industry standards**
- Code quality must be enterprise-grade
- Follow industry best practices and design patterns
- Implement proper error handling and edge cases
- Ensure scalability and maintainability
- Use professional naming conventions and documentation
- Security and performance are non-negotiable

### Rule 7: Feature Validation
**Once a feature/screen is completed for that particular app, we will test it by running the app**
- Every completed feature requires a live test
- Test on actual devices/browsers, not just simulators
- Validate user experience and performance
- Ensure cross-platform compatibility
- Document any issues found during testing

### Rule 8: Documentation Updates
**You will update the implementation plan after completing every feature/screen**
- Maintain accurate progress tracking
- Update completion status in implementation plan
- Document any changes or deviations from original plan
- Record lessons learned and improvements for future features
- Keep stakeholders informed of progress

### Rule 9: Context Management
**When your context window is 70% full, we will need to move to a different chat**
- Monitor context window usage throughout development
- At 70% capacity, complete current task and prepare handoff
- Create comprehensive handoff prompt including:
  - Current project state and progress
  - What we're working on currently
  - Next steps and priorities
  - Any pending issues or decisions
  - Relevant code snippets or configurations
  - File locations and structure

## 🏗️ Technical Standards

### Code Quality Standards
- **TypeScript**: Use strict typing for all applications
- **ESLint + Prettier**: Enforce consistent code formatting
- **Unit Testing**: Minimum 80% test coverage
- **Error Handling**: Comprehensive error boundaries and try-catch blocks
- **Performance**: Mobile-first optimization approach
- **Security**: Input validation, authentication, and data protection

### File Structure Standards
```
feature-name/
├── components/
│   ├── FeatureName.tsx          # Main component
│   ├── FeatureName.styles.ts    # Styled components
│   └── FeatureName.test.tsx     # Unit tests
├── hooks/
│   └── useFeatureName.ts        # Custom hooks
├── services/
│   └── featureNameService.ts    # Business logic
├── types/
│   └── featureName.types.ts     # TypeScript interfaces
└── utils/
    └── featureNameUtils.ts      # Utility functions
```

### Naming Conventions
- **Files**: PascalCase for components, camelCase for utilities
- **Variables**: camelCase for variables and functions
- **Constants**: UPPER_SNAKE_CASE for constants
- **Components**: PascalCase with descriptive names
- **API Endpoints**: kebab-case following REST conventions

### Git Workflow Standards
- **Commit Messages**: Follow conventional commits format
- **Branch Naming**: `feature/feature-name`, `fix/bug-description`
- **Pull Requests**: Required for all changes, include tests
- **Documentation**: Update relevant docs with each feature

## 🧪 Testing Standards

### Testing Levels
1. **Unit Tests**: Test individual components and functions
2. **Integration Tests**: Test feature workflows
3. **End-to-End Tests**: Test complete user journeys
4. **Performance Tests**: Validate app performance metrics
5. **Security Tests**: Verify security implementations

### Testing Checklist per Feature
- [ ] Unit tests written and passing
- [ ] Integration tests cover main workflows
- [ ] Manual testing on target devices
- [ ] Performance benchmarks meet standards
- [ ] Accessibility requirements met
- [ ] Error scenarios handled gracefully

## 📱 Platform-Specific Standards

### Mobile App (React Native)
- **Performance**: 60fps animations, < 3s load times
- **Offline Support**: Handle network disconnections gracefully
- **Platform Guidelines**: Follow iOS and Android design guidelines
- **Testing**: Test on real devices, not just simulators

### Web Dashboard (React)
- **Responsive Design**: Mobile-first, desktop-optimized
- **Browser Support**: Chrome, Firefox, Safari, Edge (latest 2 versions)
- **Performance**: Lighthouse score > 90
- **Accessibility**: WCAG 2.1 AA compliance

### Backend Services (AWS Lambda)
- **Response Time**: < 200ms for most endpoints
- **Error Handling**: Structured error responses with proper HTTP codes
- **Logging**: Comprehensive logging for debugging and monitoring
- **Security**: Input validation, rate limiting, authentication

## 🚀 Deployment Standards

### Development Environment
- Local development with hot reloading
- Environment variable management
- Mock services for external APIs
- Automated testing in CI/CD pipeline

### Staging Environment
- Production-like infrastructure
- End-to-end testing environment
- Performance testing
- Security scanning

### Production Environment
- High availability and scalability
- Monitoring and alerting
- Backup and disaster recovery
- Security hardening

## 📊 Success Metrics

### Code Quality Metrics
- Test coverage > 80%
- ESLint violations = 0
- TypeScript strict mode enabled
- Performance budgets met

### Feature Completion Metrics
- All acceptance criteria met
- Manual testing completed
- Documentation updated
- Performance benchmarks passed

### Business Metrics
- User experience scores
- Performance metrics
- Error rates and reliability
- Security compliance

## 🔄 Review Process

### Feature Review Checklist
- [ ] Code quality standards met
- [ ] All tests passing
- [ ] Manual testing completed
- [ ] Documentation updated
- [ ] Performance validated
- [ ] Security reviewed

### Implementation Plan Updates
After each feature completion:
1. Mark feature as completed in implementation plan
2. Update any timeline adjustments
3. Document lessons learned
4. Identify improvements for next features
5. Validate overall project progress

## 🎯 Context Handoff Protocol

### When Context Reaches 70%
1. **Complete Current Task**: Finish the feature being worked on
2. **Update Documentation**: Ensure all progress is documented
3. **Create Handoff Prompt**: Include all necessary context for continuation
4. **Validate State**: Ensure project is in a clean, testable state

### Handoff Prompt Structure
```
# Agora Project Handoff - [Date]

## Current Status
- Phase: [Current Phase]
- Week: [Current Week]
- Feature: [Current Feature]
- Progress: [% Complete]

## What We Just Completed
- [List of completed items]

## What We're Working On
- [Current task details]
- [Any in-progress work]

## Next Steps
- [Immediate next tasks]
- [Priority order]

## Important Context
- [Any decisions made]
- [Issues discovered]
- [File locations]

## Code Snippets
- [Any relevant code that needs context]
```

---

**These rules are non-negotiable and must be followed throughout the entire development process. They ensure we build a world-class platform worthy of disrupting a multi-billion dollar industry.** 