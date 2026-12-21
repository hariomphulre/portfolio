export function TechnicalSkills() {
  return <section className="section portfolio-section" id="skills">
    <h2>Technical Skills</h2>
    <div className="skills-table-scroll">
      <table className="skills-matrix">
        <thead>
          <tr>
            <th scope="col">Languages</th>
            <th scope="col">Frameworks / Libraries</th>
            <th scope="col">Databases</th>
            <th scope="col">DevOps &amp; Tools</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><img src="/images/skills/languages-group.svg" alt="C, C++, TypeScript, JavaScript" /></td>
            <td><img src="/images/skills/frameworks-group.svg" alt="React, Next.js, Node.js, Express, Redux, Tailwind CSS" /></td>
            <td>
              <img src="/images/skills/databases-group.svg" alt="PostgreSQL, MySQL, MongoDB" /><br />
              <img src="/images/skills/database-tools-group.svg" alt="Redis, Cassandra" />{' '}
              <img src="/images/skills/clickhouse.svg" width="48" height="48" alt="ClickHouse" />
            </td>
            <td><img src="/images/skills/devops-group.svg" alt="Docker, Kubernetes, Nginx, AWS, Git, GitHub Actions, Linux, Postman, RabbitMQ, Kafka, Terraform" /></td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>;
}
